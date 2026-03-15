// carrito-system.js - VERSIÓN COMPLETA MEJORADA - LIMPIA AL CERRAR SESIÓN Y NAVEGADOR
import { supabase } from './supabase-config.js'

class CarritoSystem {
    constructor() {
        this.carrito = []
        this.botonFlotante = null
        this.barraLateral = null
        this.estaAbierto = false
        this.usuarioId = null
        this.inicializar()
    }

    inicializar() {
        this.crearBotonFlotante()
        this.crearBarraLateral()
        this.verificarSesionYCarrito()
        this.actualizarInterfaz()
        this.configurarEventosGlobales()
        this.configurarEventosAuth()
        console.log('🛒 Sistema de carrito inicializado - Modo sesión')
    }

    async verificarSesionYCarrito() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                // Usuario logueado - cargar carrito de sessionStorage
                this.usuarioId = user.id
                this.carrito = this.obtenerCarritoSession()
                console.log('👤 Carrito de sesión cargado para:', user.email, 'Items:', this.carrito.length)
            } else {
                // Usuario no logueado - limpiar carrito
                this.usuarioId = null
                this.carrito = []
                console.log('🔓 Usuario no logueado - carrito vacío')
            }
        } catch (error) {
            console.error('❌ Error verificando sesión:', error)
            this.carrito = []
        }
    }

    // 🆕 CAMBIO: Usar sessionStorage (se limpia al cerrar navegador)
    obtenerCarritoSession() {
        try {
            if (!this.usuarioId) return []
            
            const clave = `carrito_sesion_${this.usuarioId}`
            const carritoGuardado = sessionStorage.getItem(clave)
            return carritoGuardado ? JSON.parse(carritoGuardado) : []
        } catch (error) {
            console.error('Error cargando carrito de sesión:', error)
            return []
        }
    }

    guardarCarritoSession() {
        if (!this.usuarioId) return
        
        try {
            const clave = `carrito_sesion_${this.usuarioId}`
            sessionStorage.setItem(clave, JSON.stringify(this.carrito))
        } catch (error) {
            console.error('Error guardando carrito de sesión:', error)
        }
    }

    crearBotonFlotante() {
        this.botonFlotante = document.createElement('button')
        this.botonFlotante.className = 'carrito-flotante'
        this.botonFlotante.innerHTML = `
            🛒 
            <span class="carrito-contador">${this.carrito.length}</span>
        `
        this.botonFlotante.style.display = this.carrito.length > 0 ? 'flex' : 'none'
        
        document.body.appendChild(this.botonFlotante)
        
        this.botonFlotante.addEventListener('click', (e) => {
            e.stopPropagation()
            this.toggleBarraLateral()
        })
    }

    crearBarraLateral() {
        this.barraLateral = document.createElement('div')
        this.barraLateral.className = 'carrito-lateral'
        this.barraLateral.innerHTML = `
            <div class="carrito-header">
                <h3>🛒 Tu Carrito</h3>
                <button class="cerrar-carrito">&times;</button>
            </div>
            <div class="carrito-items"></div>
            <div class="carrito-footer">
                <div class="carrito-total">
                    <strong>Total: $<span id="total-carrito">0.00</span></strong>
                </div>
                <button class="btn-comprar-carrito" id="btnComprarCarrito">
                    Comprar Ahora
                </button>
                <button class="btn-vaciar-carrito" id="btnVaciarCarrito">
                    Vaciar Carrito
                </button>
            </div>
        `

        document.body.appendChild(this.barraLateral)

        // Event listeners
        this.barraLateral.querySelector('.cerrar-carrito').addEventListener('click', () => {
            this.cerrarBarraLateral()
        })

        this.barraLateral.querySelector('#btnComprarCarrito').addEventListener('click', () => {
            this.procesarCompra()
        })

        this.barraLateral.querySelector('#btnVaciarCarrito').addEventListener('click', () => {
            this.vaciarCarrito()
        })

        // Cerrar al hacer click fuera
        document.addEventListener('click', (e) => {
            if (this.estaAbierto && 
                !this.barraLateral.contains(e.target) && 
                e.target !== this.botonFlotante &&
                !e.target.closest('.card') &&
                !e.target.closest('#modal')
            ) {
                this.cerrarBarraLateral()
            }
        })
    }

    async agregarAlCarrito(pelicula) {
        // 🔐 VERIFICAR SESIÓN ANTES DE AGREGAR
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            this.mostrarNotificacion('🔐 Inicia sesión para usar el carrito', 'error')
            this.cerrarBarraLateral()
            
            // Disparar evento para abrir modal de login
            const event = new CustomEvent('abrirModalAuth')
            document.dispatchEvent(event)
            return false
        }

        // Verificar si ya está en el carrito
        const yaExiste = this.carrito.some(item => item.title === pelicula.title)
        
        if (yaExiste) {
            this.mostrarNotificacion('⚠️ Esta película ya está en tu carrito', 'info')
            return false
        }

        this.carrito.push({
            id: Date.now().toString(),
            title: pelicula.title,
            price: parseFloat(pelicula.price),
            img: pelicula.img,
            author: pelicula.author,
            year: pelicula.year
        })

        this.guardarCarritoSession()
        this.actualizarInterfaz()
        this.mostrarNotificacion('✅ Añadido al carrito', 'exito')
        
        return true
    }

    eliminarDelCarrito(id) {
        this.carrito = this.carrito.filter(item => item.id !== id)
        this.guardarCarritoSession()
        this.actualizarInterfaz()
        this.mostrarNotificacion('🗑️ Eliminado del carrito', 'info')
    }

    actualizarInterfaz() {
        // Actualizar botón flotante
        if (this.botonFlotante) {
            const contador = this.botonFlotante.querySelector('.carrito-contador')
            if (contador) {
                contador.textContent = this.carrito.length
            }
            this.botonFlotante.style.display = this.carrito.length > 0 ? 'flex' : 'none'
        }

        // Actualizar barra lateral si está abierta
        if (this.barraLateral && this.estaAbierto) {
            this.actualizarVistaCarrito()
        }
    }

    actualizarVistaCarrito() {
        const itemsContainer = this.barraLateral.querySelector('.carrito-items')
        const totalElement = this.barraLateral.querySelector('#total-carrito')
        
        if (this.carrito.length === 0) {
            itemsContainer.innerHTML = `
                <div class="carrito-vacio">
                    <p>Tu carrito está vacío</p>
                    <p>¡Agrega algunas películas!</p>
                </div>
            `
            totalElement.textContent = '0.00'
            return
        }

        let total = 0
        itemsContainer.innerHTML = this.carrito.map(item => {
            total += item.price
            return `
                <div class="carrito-item" data-id="${item.id}">
                    <img src="${item.img}" alt="${item.title}" onerror="this.src='./Imagenes/cuadro.jpeg'">
                    <div class="item-info">
                        <h4>${item.title}</h4>
                        <p>${item.author} (${item.year})</p>
                        <span class="item-price">$${item.price.toFixed(2)}</span>
                    </div>
                    <button class="btn-eliminar-item" data-id="${item.id}">−</button>
                </div>
            `
        }).join('')

        totalElement.textContent = total.toFixed(2)

        // Agregar event listeners a botones eliminar
        itemsContainer.querySelectorAll('.btn-eliminar-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation()
                const id = btn.dataset.id
                this.eliminarDelCarrito(id)
            })
        })
    }

    toggleBarraLateral() {
        if (this.estaAbierto) {
            this.cerrarBarraLateral()
        } else {
            this.abrirBarraLateral()
        }
    }

    abrirBarraLateral() {
        this.actualizarVistaCarrito()
        this.barraLateral.classList.add('abierto')
        this.estaAbierto = true
    }

    cerrarBarraLateral() {
        this.barraLateral.classList.remove('abierto')
        this.estaAbierto = false
    }

    
    // 🆕 VERSIÓN MEJORADA: Siempre muestra mensaje de "Carrito vaciado"
    vaciarCarrito() {
        console.log('🔘 Botón vaciar carrito presionado')
        console.log('📦 Items antes de vaciar:', this.carrito.length)
    
        // VACIAR el carrito sin importar si tiene items o no
        const habiaItems = this.carrito.length > 0
        this.carrito = []
        this.guardarCarritoSession()
        this.actualizarInterfaz()
        this.cerrarBarraLateral()
    
        // SIEMPRE mostrar "Carrito vaciado" cuando se presiona el botón
        this.mostrarNotificacion('🧹 Carrito vaciado', 'info')
    
        console.log('✅ Carrito vaciado - Había items:', habiaItems)
    }

    // 🆕 NUEVO: Limpiar carrito al cerrar sesión
    async limpiarCarritoSesion() {
        console.log('🧹 Limpiando carrito por cierre de sesión...')
        this.carrito = []
        
        // Limpiar de sessionStorage
        if (this.usuarioId) {
            const clave = `carrito_sesion_${this.usuarioId}`
            sessionStorage.removeItem(clave)
        }
        
        this.actualizarInterfaz()
        this.cerrarBarraLateral()
        console.log('✅ Carrito limpiado completamente')
    }

    // MÉTODO MEJORADO: Procesar compra
    async procesarCompra() {
        if (this.carrito.length === 0) {
            this.mostrarNotificacion('❌ El carrito está vacío', 'error')
            return
        }

        // Verificar autenticación
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            this.mostrarNotificacion('🔐 Inicia sesión para comprar', 'error')
            this.cerrarBarraLateral()
            
            const event = new CustomEvent('abrirModalAuth')
            document.dispatchEvent(event)
            return
        }

        try {
            const total = this.carrito.reduce((sum, item) => sum + item.price, 0)
            
            const { data, error } = await supabase
                .from('pedidos')
                .insert([
                    {
                        user_id: user.id,
                        username: user.email.split('@')[0],
                        tipo_pedido: 'carrito',
                        productos: this.carrito,
                        estado: 'pendiente'
                    }
                ])
                .select()

            if (error) throw error

            console.log('✅ Pedido guardado:', data)
            
            // VACIAR CARRITO DESPUÉS DE COMPRA EXITOSA
            this.vaciarCarritoSilencioso()
            
            // MOSTRAR MODAL WILCASH PARA PAGO
            if (data && data[0]) {
                const pedidoId = data[0].id
                if (window.wilcashSystem && window.wilcashSystem.mostrarModalPago) {
                    window.wilcashSystem.mostrarModalPago(pedidoId, total)
                    this.mostrarNotificacion('🎉 ¡Pedido realizado! Genera tu código de pago', 'exito')
                } else {
                    this.mostrarNotificacion('🎉 ¡Pedido realizado! Estado: Pendiente', 'exito')
                }
            }
            
        } catch (error) {
            console.error('❌ Error al guardar pedido:', error)
            this.mostrarNotificacion('❌ Error al procesar pedido', 'error')
        }
    }

    // 🆕 NUEVO MÉTODO: Vaciar carrito silenciosamente (sin notificación)
    vaciarCarritoSilencioso() {
        this.carrito = []
        this.guardarCarritoSession()
        this.actualizarInterfaz()
    }

    // 🆕 NUEVO: Configurar eventos de autenticación
    configurarEventosAuth() {
        // Escuchar cuando el usuario cierra sesión
        document.addEventListener('sesionCerrada', () => {
            this.limpiarCarritoSesion()
        })

        // Escuchar cuando el usuario inicia sesión
        document.addEventListener('sesionIniciada', async (event) => {
            await this.verificarSesionYCarrito()
            this.actualizarInterfaz()
            console.log('🔄 Carrito actualizado después de login')
        })
    }

    configurarEventosGlobales() {
        document.addEventListener('agregarAlCarrito', (e) => {
            this.agregarAlCarrito(e.detail)
        })
    }

    // 🆕 VERSIÓN MEJORADA: Sistema de notificaciones más robusto
    mostrarNotificacion(mensaje, tipo = 'info') {
    console.log('🔔 Intentando mostrar notificación:', mensaje)
    
    // Intentar con el sistema de auth primero
    if (window.sistemaAuth && window.sistemaAuth.mostrarNotificacion) {
        console.log('✅ Usando sistemaAuth para notificación')
        window.sistemaAuth.mostrarNotificacion(mensaje, tipo)
        return
    }
    
    // Si no funciona, usar el sistema unificado de notificaciones
    if (window.notificationSystem) {
        console.log('✅ Usando notificationSystem para notificación')
        const tipos = {
            'exito': 'success',
            'error': 'error', 
            'info': 'info'
        }
        window.notificationSystem.show(mensaje, tipos[tipo] || 'info', 3000)
        return
    }
    
    // Fallback: notificación simple
    console.log('✅ Usando notificación de fallback')
    const notificacion = document.createElement('div')
    notificacion.className = `notificacion-simple ${tipo}`
    notificacion.innerHTML = `
        <div style="
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${tipo === 'exito' ? '#00b894' : tipo === 'error' ? '#e63946' : '#007bff'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10002;
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            border: 2px solid ${tipo === 'exito' ? '#00a085' : tipo === 'error' ? '#c1121f' : '#0056b3'};
            animation: slideInNotification 0.3s ease;
        ">
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.2rem;">
                    ${tipo === 'exito' ? '✅' : tipo === 'error' ? '❌' : 'ℹ️'}
                </span>
                <span>${mensaje}</span>
            </div>
        </div>
    `
    
    document.body.appendChild(notificacion)
    
    setTimeout(() => {
        if (notificacion.parentNode) {
            notificacion.style.animation = 'slideOutNotification 0.3s ease'
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion)
                }
            }, 300)
        }
    }, 3000)
}

}


// Inicializar cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    window.carritoSystem = new CarritoSystem()
})
