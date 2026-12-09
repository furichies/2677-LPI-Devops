// cooperativa-tcp: servidor TCP sencillo (no-HTTP) para el cap. 5.
// Modos: banner+echo, echo puro, o stream (una línea por segundo).
package main

import (
	"bufio"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	var (
		port = flag.Int("port", 2023, "puerto TCP")
		mode = flag.String("mode", "banner", "banner|echo|stream")
		name = flag.String("name", "cooperativa-tcp", "nombre mostrado en el banner")
	)
	flag.Parse()

	ln, err := net.Listen("tcp", fmt.Sprintf(":%d", *port))
	if err != nil {
		log.Fatalf("listen: %v", err)
	}
	log.Printf("%s escuchando en :%d (modo %s)", *name, *port, *mode)

	ch := make(chan os.Signal, 1)
	signal.Notify(ch, syscall.SIGTERM, syscall.SIGINT)
	go func() { <-ch; log.Printf("señal recibida: cerrando"); _ = ln.Close() }()

	for {
		conn, err := ln.Accept()
		if err != nil {
			return
		}
		go handle(conn, *mode, *name)
	}
}

func handle(c net.Conn, mode, name string) {
	defer c.Close()
	peer := c.RemoteAddr().String()
	host, _ := os.Hostname()
	log.Printf("conexión de %s (pod=%s)", peer, host)

	switch mode {
	case "stream":
		for i := 1; ; i++ {
			if _, err := fmt.Fprintf(c, "[%s] %s frame=%d pod=%s\r\n", time.Now().Format("15:04:05"), name, i, host); err != nil {
				return
			}
			time.Sleep(time.Second)
		}
	default:
		fmt.Fprintf(c, "=== %s ===\r\n", name)
		fmt.Fprintf(c, "pod=%s  hora=%s  modo=%s\r\n", host, time.Now().Format(time.RFC3339), mode)
		fmt.Fprintln(c, "escribe algo y te lo devuelvo; 'quit' para salir")
		if mode == "echo" {
			_, _ = io.Copy(c, c)
			return
		}
		sc := bufio.NewScanner(c)
		for sc.Scan() {
			line := sc.Text()
			if line == "quit" || line == "exit" {
				fmt.Fprintln(c, "adiós")
				return
			}
			fmt.Fprintf(c, "echo> %s\r\n", line)
		}
	}
}