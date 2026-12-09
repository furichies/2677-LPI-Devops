// cooperativa-rootcheck: comprueba el UID efectivo. Sirve para explicar SCC (cap. 8).
package main

import (
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	uid := os.Geteuid()
	host, _ := os.Hostname()
	fmt.Printf("pod=%s uid=%d gid=%d\n", host, uid, os.Getegid())
	if uid != 0 {
		fmt.Println("RESULTADO: NO soy root -> restringido por la SCC (cambia la SCC o el securityContext)")
		os.Exit(1)
	}
	fmt.Println("RESULTADO: soy UID 0 -> la SCC permite root")

	ch := make(chan os.Signal, 1)
	signal.Notify(ch, syscall.SIGTERM, syscall.SIGINT)
	go func() {
		for {
			time.Sleep(30 * time.Second)
			fmt.Printf("sigo vivo como uid=%d pod=%s\n", os.Geteuid(), host)
		}
	}()
	sig := <-ch
	log.Printf("señal %s: saliendo", sig)
}