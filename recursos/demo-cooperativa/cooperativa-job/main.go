// cooperativa-job: usa la ServiceAccount montada para operar la API de Kubernetes (cap. 8).
// Variables: NAMESPACE, DEPLOYMENT, REPLICAS (vacío = solo consultar).
package main

import (
	"bytes"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

const saDir = "/var/run/secrets/kubernetes.io/serviceaccount"

func main() {
	ns := env("NAMESPACE", readFile(saDir+"/namespace"))
	dep := env("DEPLOYMENT", "panel")
	replicas := env("REPLICAS", "")
	api := env("API_SERVER", "https://kubernetes.default.svc")
	if ns == "" || dep == "" {
		log.Fatal("faltan NAMESPACE o DEPLOYMENT")
	}

	token := readFile(saDir + "/token")
	ca, err := os.ReadFile(saDir + "/ca.crt")
	if err != nil {
		log.Fatalf("ca.crt: %v", err)
	}
	pool := x509.NewCertPool()
	pool.AppendCertsFromPEM(ca)
	client := &http.Client{
		Timeout: 15 * time.Second,
		Transport: &http.Transport{TLSClientConfig: &tls.Config{RootCAs: pool, MinVersion: tls.VersionTLS12}},
	}

	url := fmt.Sprintf("%s/apis/apps/v1/namespaces/%s/deployments/%s/scale", api, ns, dep)
	method := http.MethodGet
	var body io.Reader
	if replicas != "" {
		method = http.MethodPatch
		payload := map[string]any{"spec": map[string]any{"replicas": toInt(replicas)}}
		b, _ := json.Marshal(payload)
		body = bytes.NewReader(b)
	}

	req, _ := http.NewRequest(method, url, body)
	req.Header.Set("Authorization", "Bearer "+strings.TrimSpace(token))
	if replicas != "" {
		req.Header.Set("Content-Type", "application/merge-patch+json")
	}

	resp, err := client.Do(req)
	if err != nil {
		log.Fatalf("llamada a la API: %v", err)
	}
	defer resp.Body.Close()
	out, _ := io.ReadAll(resp.Body)
	fmt.Printf("--- cooperativa-job ---\n")
	fmt.Printf("método : %s\nrecurso: %s\nhttp   : %d\n", method, url, resp.StatusCode)
	var pretty bytes.Buffer
	if json.Indent(&pretty, out, "", "  ") == nil {
		fmt.Println(strings.TrimSpace(pretty.String()))
	} else {
		fmt.Println(strings.TrimSpace(string(out)))
	}
	if resp.StatusCode >= 300 {
		os.Exit(1)
	}
}

func env(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func readFile(p string) string {
	b, err := os.ReadFile(p)
	if err != nil {
		return ""
	}
	return strings.TrimSpace(string(b))
}

func toInt(s string) int {
	n := 0
	for _, c := range s {
		if c < '0' || c > '9' {
			return n
		}
		n = n*10 + int(c-'0')
	}
	return n
}