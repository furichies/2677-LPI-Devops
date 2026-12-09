// cooperativa-web: servidor HTTP de diagnóstico para los laboratorios DO280.
// Solo biblioteca estándar. Ver README para endpoints.
package main

import (
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"sort"
	"strconv"
	"strings"
	"sync/atomic"
	"syscall"
	"time"
)

var version = "dev"

var (
	hits    atomic.Int64
	ready   atomic.Bool
	started = time.Now()
)

func main() {
	var (
		addr      = flag.String("addr", "0.0.0.0", "dirección de escucha")
		port      = flag.Int("port", 8080, "puerto de escucha")
		tlsOn     = flag.Bool("tls", false, "servir HTTPS")
		certFile  = flag.String("cert", "/etc/tls/tls.crt", "certificado TLS")
		keyFile   = flag.String("key", "/etc/tls/tls.key", "clave TLS")
		requireCC = flag.Bool("require-client-cert", false, "exigir certificado de cliente (mTLS)")
		clientCA  = flag.String("client-ca", "/etc/tls/ca.crt", "CA para validar cliente")
		delay     = flag.Duration("startup-delay", 0, "retardo antes de escuchar (demo readiness)")
	)
	flag.Parse()

	ready.Store(true)
	instance := hostname() + "-" + hex(time.Now().UnixNano())

	if *delay > 0 {
		log.Printf("startup-delay=%s", *delay)
		time.Sleep(*delay)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/", banner)
	mux.HandleFunc("/whoami", whoami)
	mux.HandleFunc("/version", func(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, version) })
	mux.HandleFunc("/env", showEnv)
	mux.HandleFunc("/config", showConfig)
	mux.HandleFunc("/logs", emitLog)
	mux.HandleFunc("/slow", slow)
	mux.HandleFunc("/load", load)
	mux.HandleFunc("/downstream", downstream)
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("ok\n")) })
	mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
		if ready.Load() {
			w.Write([]byte("ready\n"))
			return
		}
		http.Error(w, "not ready", http.StatusServiceUnavailable)
	})
	mux.HandleFunc("/fail", func(w http.ResponseWriter, r *http.Request) { ready.Store(false); w.Write([]byte("readiness OFF\n")) })
	mux.HandleFunc("/recover", func(w http.ResponseWriter, r *http.Request) { ready.Store(true); w.Write([]byte("readiness ON\n")) })

	srv := &http.Server{
		Addr:    net.JoinHostPort(*addr, strconv.Itoa(*port)),
		Handler: withLogging(mux, instance),
	}

	if *tlsOn {
		cfg := &tls.Config{MinVersion: tls.VersionTLS12}
		if *requireCC {
			pool := x509.NewCertPool()
			pem, err := os.ReadFile(*clientCA)
			if err != nil {
				log.Fatalf("leyendo client-ca: %v", err)
			}
			pool.AppendCertsFromPEM(pem)
			cfg.ClientCAs = pool
			cfg.ClientAuth = tls.RequireAndVerifyClientCert
		}
		srv.TLSConfig = cfg
	}

	go stopOnSignal(srv)

	scheme := "http"
	if *tlsOn {
		scheme = "https"
	}
	log.Printf("cooperativa-web %s escuchando en %s://%s", version, scheme, srv.Addr)
	var err error
	if *tlsOn {
		err = srv.ListenAndServeTLS(*certFile, *keyFile)
	} else {
		err = srv.ListenAndServe()
	}
	if err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}

func stopOnSignal(srv *http.Server) {
	ch := make(chan os.Signal, 1)
	signal.Notify(ch, syscall.SIGTERM, syscall.SIGINT)
	sig := <-ch
	log.Printf("recibida señal %s: apagando ordenadamente", sig)
	_ = srv.Close()
}

func withLogging(next http.Handler, instance string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		n := hits.Add(1)
		t0 := time.Now()
		next.ServeHTTP(w, r)
		log.Printf("hit=%d pod=%s %s %s ua=%q dur=%s", n, instance, r.Method, r.URL, r.UserAgent(), time.Since(t0).Round(time.Millisecond))
	})
}

func banner(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/" {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	fmt.Fprintf(w, `+--------------------------------------------------+
|   COOPERATIVA-WEB  ::  material DO280            |
+--------------------------------------------------+
  version : %s
  env     : %s
  pod     : %s
  ip      : %s
  uptime  : %s
  hits    : %d
`, version, env("APP_ENV", "-"), hostname(), firstIP(), time.Since(started).Round(time.Second), hits.Load())
	fmt.Fprintln(w, " endpoints: /whoami /version /env /config /healthz /readyz /fail /recover /slow /load /downstream /logs")
}

func whoami(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, 200, map[string]any{
		"pod":         hostname(),
		"node":        env("NODE_NAME", ""),
		"ips":         ips(),
		"version":     version,
		"env":         env("APP_ENV", ""),
		"hits":        hits.Load(),
		"uptime_s":    int(time.Since(started).Seconds()),
		"instance_id": env("HOSTNAME", hostname()),
	})
}

func showEnv(w http.ResponseWriter, r *http.Request) {
	m := map[string]string{}
	for _, kv := range os.Environ() {
		if i := strings.IndexByte(kv, '='); i > 0 {
			m[kv[:i]] = kv[i+1:]
		}
	}
	writeJSON(w, 200, m)
}

func showConfig(w http.ResponseWriter, r *http.Request) {
	dir := env("CONFIG_DIR", "/etc/cooperativa")
	out := map[string]string{}
	entries, err := os.ReadDir(dir)
	if err != nil {
		writeJSON(w, 200, map[string]any{"dir": dir, "note": "no existe (monta aquí un ConfigMap/Secret)", "error": err.Error()})
		return
	}
	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		b, err := os.ReadFile(dir + "/" + e.Name())
		if err == nil {
			out[e.Name()] = string(b)
		}
	}
	writeJSON(w, 200, map[string]any{"dir": dir, "files": out})
}

func emitLog(w http.ResponseWriter, r *http.Request) {
	log.Printf(`{"msg":"evento de prueba","pod":%q,"env":%q,"ts":%q}`, hostname(), env("APP_ENV", ""), time.Now().UTC().Format(time.RFC3339))
	w.Write([]byte("logged\n"))
}

func slow(w http.ResponseWriter, r *http.Request) {
	ms, _ := strconv.Atoi(r.URL.Query().Get("ms"))
	if ms <= 0 {
		ms = 1000
	}
	time.Sleep(time.Duration(ms) * time.Millisecond)
	fmt.Fprintf(w, "slept %dms\n", ms)
}

func load(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	cpuMS, _ := strconv.Atoi(q.Get("cpu"))
	mb, _ := strconv.Atoi(q.Get("mb"))
	secs, _ := strconv.Atoi(q.Get("secs"))
	if secs <= 0 {
		secs = 10
	}
	var blob []byte
	if mb > 0 {
		blob = make([]byte, mb*1024*1024)
		for i := 0; i < len(blob); i += 4096 {
			blob[i] = byte(i)
		}
	}
	deadline := time.Now().Add(time.Duration(secs) * time.Second)
	if cpuMS > 0 {
		go func() {
			for time.Now().Before(deadline) {
				t0 := time.Now()
				for time.Since(t0) < time.Duration(cpuMS)*time.Millisecond {
					_ = t0.UnixNano() * 3
				}
			}
		}()
	}
	fmt.Fprintf(w, "reservados %dMiB, cargando durante %ds\n", mb, secs)
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
	time.Sleep(time.Until(deadline))
	_ = blob
	fmt.Fprintln(w, "fin")
}

func downstream(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	host := q.Get("host")
	if host == "" {
		host = env("DB_HOST", "db")
	}
	port := q.Get("port")
	if port == "" {
		port = env("DB_PORT", "8080")
	}
	path := q.Get("path")
	if path == "" {
		path = "/"
	}
	url := fmt.Sprintf("http://%s:%s%s", host, port, path)
	client := &http.Client{Timeout: 3 * time.Second}
	t0 := time.Now()
	resp, err := client.Get(url)
	lat := time.Since(t0).Round(time.Millisecond).String()
	if err != nil {
		writeJSON(w, 502, map[string]any{"url": url, "error": err.Error(), "latency": lat})
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(io.LimitReader(resp.Body, 512))
	writeJSON(w, 200, map[string]any{"url": url, "status": resp.StatusCode, "latency": lat, "body": string(body)})
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	_ = enc.Encode(v)
}

func hostname() string {
	h, err := os.Hostname()
	if err != nil {
		return "unknown"
	}
	return h
}

func env(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func hex(n int64) string {
	const digits = "0123456789abcdef"
	b := make([]byte, 6)
	for i := 5; i >= 0; i-- {
		b[i] = digits[n&0xf]
		n >>= 4
	}
	return string(b)
}

func ips() []string {
	var out []string
	ifaces, _ := net.Interfaces()
	for _, ifc := range ifaces {
		addrs, _ := ifc.Addrs()
		for _, a := range addrs {
			if ipn, ok := a.(*net.IPNet); ok && ipn.IP.To4() != nil {
				out = append(out, ipn.IP.String())
			}
		}
	}
	sort.Strings(out)
	return out
}

func firstIP() string {
	if v := ips(); len(v) > 0 {
		return v[0]
	}
	return "127.0.0.1"
}