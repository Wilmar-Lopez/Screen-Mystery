// auth-system.js - VERSIÓN CORREGIDA SIN DUPLICADOS
import { supabase } from './supabase-config.js'
import { ModalAuth } from './auth-modal.js'

class SistemaAuth {
    constructor() {
        this.usuario = null
        this.modalAuth = null
        this.sesionVerificada = false
        this.inicializar()
    }

    async inicializar() {
        console.log('🔐 Iniciando sistema de autenticación...')
        this.actualizarInterfazNoLogueado()
        this.verificarSesionActiva()
        this.configurarBotones()
        this.configurarEventosGlobales()
        this.modalAuth = new ModalAuth(this)
        window.supabase = supabase
    }

    async verificarSesionActiva() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                this.usuario = user
                await this.obtenerDatosUsuario()
                this.actualizarInterfazUsuario()
                console.log('👤 Usuario logueado:', this.usuario.email)
                await this.verificarEmailConfirmado()
            } else {
                this.usuario = null
                console.log('🔓 No hay sesión activa')
            }
            this.sesionVerificada = true
        } catch (error) {
            console.error('❌ Error verificando sesión:', error)
        }
    }

    async obtenerDatosUsuario() {
        if (!this.usuario) return
        try {
            const { data: usuarioData, error } = await supabase
                .from('usuarios')
                .select('nombre_completo, usuario')
                .eq('id', this.usuario.id)
                .single()
            if (!error && usuarioData) {
                this.usuario.nombre_completo = usuarioData.nombre_completo
                this.usuario.nombre_usuario = usuarioData.usuario
            }
        } catch (error) {
            console.error('❌ Error obteniendo datos usuario:', error)
        }
    }

    configurarEventosGlobales() {
        document.addEventListener('abrirModalAuth', () => {
            this.mostrarModalLogin()
        })
    }

    configurarBotones() {
        const loginBtn = document.querySelector('.login-btn')
        if (loginBtn) {
            const nuevoBtn = loginBtn.cloneNode(true)
            loginBtn.parentNode.replaceChild(nuevoBtn, loginBtn)
            nuevoBtn.addEventListener('click', (e) => {
                e.preventDefault()
                e.stopPropagation()
                if (this.usuario && this.sesionVerificada) {
                    this.mostrarMenuUsuario(nuevoBtn)
                } else {
                    this.mostrarModalLogin()
                }
            })
        }
    }

    actualizarInterfazUsuario() {
        const loginBtn = document.querySelector('.login-btn')
        if (loginBtn && this.usuario) {
            const nombreMostrar = this.usuario.nombre_usuario || 
                                 this.usuario.nombre_completo || 
                                 this.usuario.email.split('@')[0]
            loginBtn.innerHTML = `${nombreMostrar} ▾`
            loginBtn.classList.add('usuario-logueado')
            loginBtn.classList.remove('no-logueado')
        }
    }

    actualizarInterfazNoLogueado() {
        const loginBtn = document.querySelector('.login-btn')
        if (loginBtn) {
            loginBtn.innerHTML = 'Iniciar Sesión'
            loginBtn.classList.remove('usuario-logueado')
            loginBtn.classList.add('no-logueado')
        }
    }

    mostrarMenuUsuario(boton) {
        let menuExistente = document.querySelector('.menu-usuario')
        if (menuExistente) menuExistente.remove()

        const menu = document.createElement('div')
        menu.className = 'menu-usuario'
        menu.innerHTML = `
            <div class="menu-contenido">
                <a href="#" class="menu-item" id="verPedidos">📋 Mis Pedidos</a>
                <a href="#" class="menu-item cerrar-sesion">🚪 Cerrar Sesión</a>
            </div>
        `

        const rect = boton.getBoundingClientRect()
        menu.style.position = 'fixed'
        menu.style.top = (rect.bottom + 5) + 'px'
        menu.style.right = (window.innerWidth - rect.right) + 'px'
        document.body.appendChild(menu)

        // EVENT LISTENER PARA PEDIDOS
        menu.querySelector('#verPedidos').addEventListener('click', async (e) => {
            e.preventDefault()
            e.stopPropagation()
            await this.mostrarHistorialPedidos()
            menu.remove()
        })

        menu.querySelector('.cerrar-sesion').addEventListener('click', async (e) => {
            e.preventDefault()
            e.stopPropagation()
            await this.cerrarSesion()
            menu.remove()
        })

        setTimeout(() => {
            const cerrarMenu = (e) => {
                if (!menu.contains(e.target) && e.target !== boton) {
                    menu.remove()
                    document.removeEventListener('click', cerrarMenu)
                }
            }
            document.addEventListener('click', cerrarMenu)
        }, 100)
    }

    async cerrarSesion() {
        try {
            const { error } = await supabase.auth.signOut()
            if (error) throw error
            
            this.usuario = null
            this.actualizarInterfazNoLogueado()
            
            if (this.modalAuth) {
                this.modalAuth.limpiarFormularios()
            }

            // 🆕 NUEVO: Disparar evento de sesión cerrada para limpiar carrito
            const event = new CustomEvent('sesionCerrada')
            document.dispatchEvent(event)
            
            this.mostrarNotificacion('Sesión cerrada correctamente', 'info')
        } catch (error) {
            console.error('❌ Error al cerrar sesión:', error)
            this.mostrarNotificacion('Error al cerrar sesión: ' + error.message, 'error')
        }
    }

    // 🆕 NUEVO CORREGIDO: Método onLoginExitoso con evento de sesión iniciada
    async onLoginExitoso(usuarioAuth, usuarioData) {
        this.usuario = usuarioAuth
        if (usuarioData) {
            this.usuario.nombre_completo = usuarioData.nombre_completo
            this.usuario.nombre_usuario = usuarioData.usuario
        }
        this.actualizarInterfazUsuario()
        this.configurarBotones()
        
        // 🆕 NUEVO: Disparar evento de sesión iniciada
        const event = new CustomEvent('sesionIniciada', { 
            detail: { usuario: this.usuario } 
        })
        document.dispatchEvent(event)
        
        await this.verificarEmailConfirmado()
    }
    
    mostrarModalLogin() {
        if (this.modalAuth) {
            this.modalAuth.mostrar()
        }
    }

    async verificarEmailConfirmado() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (user && !user.email_confirmed_at) {
                this.mostrarNotificacion(
                    '📧 Confirma tu email para desbloquear todas las funciones', 
                    'info'
                )
                this.mostrarBannerConfirmacion()
                setTimeout(() => {
                    this.offrecerReenvioConfirmacion(user.email)
                }, 5000)
                return false
            }
            return true
        } catch (error) {
            console.error('Error verificando email:', error)
            return true
        }
    }

    mostrarBannerConfirmacion() {
        if (document.querySelector('.banner-confirmacion-email')) return
        
        const banner = document.createElement('div')
        banner.className = 'banner-confirmacion-email'
        banner.innerHTML = `
            <div class="banner-content">
                <span class="banner-icon">📧</span>
                <div class="banner-text">
                    <strong>Confirma tu email</strong>
                    <p>Hemos enviado un enlace de confirmación a tu correo. Revisa tu bandeja de entrada o spam.</p>
                </div>
                <button class="banner-close">&times;</button>
            </div>
        `
        
        banner.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #007bff, #0056b3);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10001;
            min-width: 400px;
            max-width: 90%;
            box-shadow: 0 5px 20px rgba(0, 123, 255, 0.4);
            animation: slideDownBanner 0.5s ease;
            border: 2px solid #00ff88;
        `
        
        document.body.appendChild(banner)

        banner.querySelector('.banner-close').addEventListener('click', () => {
            banner.style.animation = 'slideUpBanner 0.3s ease'
            setTimeout(() => banner.remove(), 300)
        })

        setTimeout(() => {
            if (banner.parentNode) {
                banner.style.animation = 'slideUpBanner 0.3s ease'
                setTimeout(() => banner.remove(), 300)
            }
        }, 10000)
    }

    offrecerReenvioConfirmacion(email) {
        if (document.querySelector('.banner-reenvio')) return
        
        const banner = document.createElement('div')
        banner.className = 'banner-reenvio'
        banner.innerHTML = `
            <div class="banner-content">
                <span class="banner-icon">🔄</span>
                <div class="banner-text">
                    <strong>¿No recibiste el email?</strong>
                    <p>Podemos reenviarte el enlace de confirmación.</p>
                </div>
                <button class="btn-reenvio">Reenviar</button>
                <button class="banner-close">&times;</button>
            </div>
        `
        
        document.body.appendChild(banner)

        banner.querySelector('.btn-reenvio').addEventListener('click', async () => {
            try {
                const { error } = await supabase.auth.resend({
                    type: 'signup',
                    email: email
                })
                if (error) throw error
                this.mostrarNotificacion('✅ Email de confirmación reenviado', 'exito')
                banner.remove()
            } catch (error) {
                this.mostrarNotificacion('❌ Error al reenviar email', 'error')
            }
        })
        
        banner.querySelector('.banner-close').addEventListener('click', () => {
            banner.remove()
        })
    }

    mostrarNotificacion(mensaje, tipo = 'exito') {
        const notifAnterior = document.querySelector('.notificacion-premium')
        if (notifAnterior) {
            notifAnterior.style.animation = 'slideOutNotification 0.3s ease'
            setTimeout(() => notifAnterior.remove(), 300)
        }

        const notificacion = document.createElement('div')
        notificacion.className = `notificacion-premium ${tipo}`
        
        const iconos = {
            exito: '🎬',
            error: '⚠️',
            info: '💡'
        }

        notificacion.innerHTML = `
            <div class="notificacion-contenido-premium">
                <span class="notificacion-icono-premium">${iconos[tipo]}</span>
                <span class="notificacion-texto-premium">${mensaje}</span>
            </div>
            <div class="notificacion-progreso">
                <div class="notificacion-progreso-barra"></div>
            </div>
        `

        document.body.appendChild(notificacion)

        // Asegurar que la notificación esté por encima de todo
        notificacion.style.zIndex = '10002'

        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.style.animation = 'slideOutNotification 0.3s ease'
                setTimeout(() => notificacion.remove(), 300)
            }
        }, 4000)

        notificacion.addEventListener('click', () => {
            notificacion.style.animation = 'slideOutNotification 0.3s ease'
            setTimeout(() => notificacion.remove(), 300)
        })
    }

    async onLoginExitoso(usuarioAuth, usuarioData) {
        this.usuario = usuarioAuth
        if (usuarioData) {
            this.usuario.nombre_completo = usuarioData.nombre_completo
            this.usuario.nombre_usuario = usuarioData.usuario
        }
        this.actualizarInterfazUsuario()
        this.configurarBotones()
        await this.verificarEmailConfirmado()
    }

    // =============================================
    // MÉTODOS PARA HISTORIAL DE PEDIDOS - CON BOTONES NUEVOS
    // =============================================

    async mostrarHistorialPedidos() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                this.mostrarNotificacion('🔐 Inicia sesión para ver tus pedidos', 'error')
                return
            }

            const { data: pedidos, error } = await supabase
                .from('pedidos')
                .select('*')
                .eq('user_id', user.id)
                .order('fecha_hora', { ascending: false })

            if (error) throw error

            // 🆕 NUEVO: Obtener información de códigos WilCash para cada pedido
            const pedidosConCodigos = await Promise.all(
                pedidos.map(async (pedido) => {
                    const { data: codigoData } = await supabase
                        .from('wilcash_codigos')
                        .select('codigo, fecha_vencimiento, usado')
                        .eq('pedido_id', pedido.id)
                        .maybeSingle()
                    
                    return {
                        ...pedido,
                        codigo_wilcash: codigoData
                    }
                })
            )

            this.mostrarModalPedidos(pedidosConCodigos)
        } catch (error) {
            console.error('Error al cargar pedidos:', error)
            this.mostrarNotificacion('Error al cargar pedidos', 'error')
        }
    }

    mostrarModalPedidos(pedidos) {
        const modal = document.createElement('dialog')
        modal.className = 'modal pedidos-modal improved-modal'
        modal.innerHTML = `
            <div class="modal-content improved-modal-content">
                <div class="modal-header">
                    <div class="modal-icon">📋</div>
                    <h2 class="modal-title">Mis Pedidos</h2>
                    <button class="cerrar-modal-pedidos">&times;</button>
                </div>
                <div class="modal-body">
                    ${pedidos.length === 0 ? 
                        '<p class="no-pedidos">No tienes pedidos realizados</p>' : 
                        this.generarListaPedidos(pedidos)
                    }
                </div>
            </div>
        `

        document.body.appendChild(modal)
        modal.showModal()

        modal.querySelector('.cerrar-modal-pedidos').addEventListener('click', () => {
            modal.close()
            setTimeout(() => modal.remove(), 300)
        })

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.close()
                setTimeout(() => modal.remove(), 300)
            }
        })

        // 🆕 NUEVO: Configurar event listeners para los botones nuevos
        this.configurarBotonesPedidos(modal, pedidos)
    }

    // 🆕 NUEVO: Configurar los botones de generar código y eliminar
    configurarBotonesPedidos(modal, pedidos) {
        // Botones de generar código
        modal.querySelectorAll('.btn-generar-codigo').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault()
                e.stopPropagation()
                
                const pedidoId = btn.dataset.pedidoId
                await this.generarCodigoPago(pedidoId)
            })
        })

        // Botones de eliminar pedido
        modal.querySelectorAll('.btn-eliminar-pedido').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault()
                e.stopPropagation()
                
                const pedidoId = btn.dataset.pedidoId
                await this.eliminarPedido(pedidoId)
            })
        })
    }

    // 🆕 NUEVO: Función para generar código de pago
    async generarCodigoPago(pedidoId) {
        try {
            // Buscar el pedido para obtener el total
            const { data: pedido, error: pedidoError } = await supabase
                .from('pedidos')
                .select('*')
                .eq('id', pedidoId)
                .single()

            if (pedidoError) throw pedidoError

            const total = pedido.productos.reduce((sum, producto) => sum + producto.price, 0)
            
            // Verificar si ya existe un código para este pedido
            const { data: codigoExistente } = await supabase
                .from('wilcash_codigos')
                .select('id')
                .eq('pedido_id', pedidoId)
                .maybeSingle()

            if (codigoExistente) {
                this.mostrarNotificacion('⚠️ Ya existe un código de pago para este pedido', 'info')
                return
            }

            // Generar código de 6 dígitos
            const codigo = Math.floor(100000 + Math.random() * 900000).toString()
            
            // Fecha de vencimiento (24 horas desde ahora)
            const fechaVencimiento = new Date()
            fechaVencimiento.setHours(fechaVencimiento.getHours() + 24)

            // Insertar código en la base de datos
            const { data: codigoData, error: codigoError } = await supabase
                .from('wilcash_codigos')
                .insert([
                    {
                        pedido_id: pedidoId,
                        codigo: codigo,
                        monto: total,
                        fecha_vencimiento: fechaVencimiento.toISOString(),
                        usado: false
                    }
                ])
                .select()

            if (codigoError) throw codigoError

            this.mostrarNotificacion('✅ Código de pago generado: ' + codigo, 'exito')
            
            // Recargar la lista de pedidos para mostrar el nuevo código
            setTimeout(() => {
                this.mostrarHistorialPedidos()
            }, 1500)

        } catch (error) {
            console.error('Error generando código:', error)
            this.mostrarNotificacion('❌ Error al generar código: ' + error.message, 'error')
        }
    }

    // 🆕 NUEVO: Función para eliminar pedido - CORREGIDA
    async eliminarPedido(pedidoId) {
        const confirmar = confirm('¿Estás seguro de que quieres eliminar este pedido? Esta acción no se puede deshacer.')
        
        if (!confirmar) return

        try {
            console.log('🔄 Iniciando eliminación del pedido:', pedidoId)

            // Primero eliminar el código de pago si existe
            const { error: codigoError } = await supabase
                .from('wilcash_codigos')
                .delete()
                .eq('pedido_id', pedidoId)

            if (codigoError && codigoError.code !== 'PGRST116') {
                console.error('Error eliminando código:', codigoError)
            } else {
                console.log('✅ Código eliminado (si existía)')
            }

            // Luego eliminar el pedido
            const { error: pedidoError } = await supabase
                .from('pedidos')
                .delete()
                .eq('id', pedidoId)

            if (pedidoError) {
                console.error('❌ Error eliminando pedido:', pedidoError)
                throw pedidoError
            }

            console.log('✅ Pedido eliminado de la base de datos')
            this.mostrarNotificacion('✅ Pedido eliminado correctamente', 'exito')
            
            // Cerrar y volver a abrir el modal para refrescar la lista
            const modalExistente = document.querySelector('.pedidos-modal')
            if (modalExistente) {
                modalExistente.close()
                setTimeout(() => {
                    modalExistente.remove()
                    this.mostrarHistorialPedidos()
                }, 500)
            }

        } catch (error) {
            console.error('❌ Error eliminando pedido:', error)
            this.mostrarNotificacion('❌ Error al eliminar pedido: ' + error.message, 'error')
        }
    }

    // FUNCIÓN PARA ACTUALIZAR ESTADO DE PAGO - INTEGRACIÓN WILCASH
    async actualizarEstadoPago(codigo) {
        try {
            // Buscar el código en wilcash_codigos
            const { data: codigoData, error: codigoError } = await supabase
                .from('wilcash_codigos')
                .select('*, pedidos(*)')
                .eq('codigo', codigo)
                .single()

            if (codigoError) throw codigoError

            if (!codigoData) {
                throw new Error('Código no encontrado')
            }

            // Verificar que no esté vencido
            if (new Date(codigoData.fecha_vencimiento) < new Date()) {
                throw new Error('Código vencido')
            }

            // Verificar que no esté usado
            if (codigoData.usado) {
                throw new Error('Código ya fue utilizado')
            }

            // Actualizar código como usado
            const { error: updateError } = await supabase
                .from('wilcash_codigos')
                .update({ usado: true })
                .eq('codigo', codigo)

            if (updateError) throw updateError

            // Actualizar estado del pedido a "pagado"
            const { error: pedidoError } = await supabase
                .from('pedidos')
                .update({ estado: 'pagado' })
                .eq('id', codigoData.pedido_id)

            if (pedidoError) throw pedidoError

            return { success: true, pedido_id: codigoData.pedido_id }

        } catch (error) {
            console.error('Error actualizando estado de pago:', error)
            throw error
        }
    }

    // FUNCIÓN CORREGIDA - BOTÓN EN ESTADO SUSPENDIDO CUANDO HAY CÓDIGO
    generarListaPedidos(pedidos) {
        return `
            <div class="lista-pedidos">
                ${pedidos.map((pedido, index) => {
                    const total = pedido.productos.reduce((sum, producto) => sum + producto.price, 0)
                    const tieneCodigo = pedido.codigo_wilcash
                    const codigoVigente = tieneCodigo && 
                                         new Date(pedido.codigo_wilcash.fecha_vencimiento) > new Date() && 
                                         !pedido.codigo_wilcash.usado

                    return `
                    <div class="pedido-item">
                        <div class="pedido-header">
                            <strong>Pedido #${index + 1} - ID: ${pedido.id.slice(-8)}</strong>
                            <span class="estado-pedido ${pedido.estado}">${pedido.estado}</span>
                        </div>
                        <div class="pedido-fecha">
                            ${new Date(pedido.fecha_hora).toLocaleDateString('es-ES', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                        
                        ${tieneCodigo && codigoVigente ? `
                            <div class="codigo-pedido">
                                <div class="codigo-icon">💰</div>
                                <div class="codigo-info">
                                    <strong>Código de Pago: ${pedido.codigo_wilcash.codigo}</strong>
                                    <br>
                                    <small>Vence: ${new Date(pedido.codigo_wilcash.fecha_vencimiento).toLocaleString()}</small>
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="pedido-productos">
                            ${pedido.productos.map(producto => `
                                <div class="producto-pedido">
                                    <span>🎬 ${producto.title}</span>
                                    <span>$${producto.price.toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="pedido-total">
                            <strong>Total: $${total.toFixed(2)}</strong>
                        </div>
                        
                        <div class="pedido-acciones">
                            <button class="btn-generar-codigo ${tieneCodigo ? 'suspendido' : ''}" 
                                    data-pedido-id="${pedido.id}"
                                    ${tieneCodigo ? 'disabled' : ''}>
                                <span class="btn-icon">🔐</span>
                                ${tieneCodigo ? 'Código Generado' : 'Generar Código'}
                            </button>
                            
                            <button class="btn-eliminar-pedido" data-pedido-id="${pedido.id}">
                                <span class="btn-icon">🗑️</span>
                                Eliminar Pedido
                            </button>
                        </div>
                        
                        ${index < pedidos.length - 1 ? '<div class="separador-pedidos">-------------------------------------</div>' : ''}
                    </div>
                    `
                }).join('')}
            </div>
        `
    }
    
}

// Inicializar cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    new SistemaAuth()
})



