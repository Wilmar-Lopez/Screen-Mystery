// wilcash-system.js - SISTEMA DE PAGOS WILCASH ADAPTADO A TU BD
import { supabase } from './supabase-config.js'

class WilcashSystem {
    constructor() {
        this.codigoGenerado = null
        this.timerInterval = null
        this.scrollPosition = 0
    }

    // Generar código único de 6 dígitos
    generarCodigoUnico() {
        return Math.floor(100000 + Math.random() * 900000).toString()
    }

    // Calcular fecha de vencimiento (24 horas)
    calcularVencimiento() {
        const ahora = new Date()
        const vencimiento = new Date(ahora.getTime() + 24 * 60 * 60 * 1000)
        return vencimiento.toISOString()
    }

    // Bloquear scroll del body
    bloquearScroll() {
        this.scrollPosition = window.pageYOffset
        document.body.style.overflow = 'hidden'
        document.body.style.position = 'fixed'
        document.body.style.top = `-${this.scrollPosition}px`
        document.body.style.width = '100%'
    }

    // Restaurar scroll del body
    restaurarScroll() {
        document.body.style.removeProperty('overflow')
        document.body.style.removeProperty('position')
        document.body.style.removeProperty('top')
        document.body.style.removeProperty('width')
        window.scrollTo(0, this.scrollPosition)
    }

    // OBTENER CÓDIGO DE UN PEDIDO - NUEVO MÉTODO
    async obtenerCodigoDePedido(pedidoId) {
        try {
            const { data, error } = await supabase
                .from('wilcash_codigos')
                .select('codigo, fecha_vencimiento, usado')
                .eq('pedido_id', pedidoId)
                .eq('usado', false)
                .single();

            if (error) {
                if (error.code === 'PGRST116') { // No encontrado
                    return null;
                }
                throw error;
            }
            
            return data;
        } catch (error) {
            console.error('Error obteniendo código:', error);
            return null;
        }
    }

    // ELIMINAR PEDIDO COMPLETO - NUEVO MÉTODO
    async eliminarPedido(pedidoId) {
        try {
            console.log('🗑️ Eliminando pedido:', pedidoId);

            // Primero eliminar códigos de pago asociados
            const { error: errorCodigos } = await supabase
                .from('wilcash_codigos')
                .delete()
                .eq('pedido_id', pedidoId);

            if (errorCodigos) {
                console.error('Error eliminando códigos:', errorCodigos);
            }

            // Luego eliminar el pedido
            const { error } = await supabase
                .from('pedidos')
                .delete()
                .eq('id', pedidoId);

            if (error) throw error;

            console.log('✅ Pedido eliminado:', pedidoId);
            return { success: true };

        } catch (error) {
            console.error('❌ Error eliminando pedido:', error);
            return { success: false, error: error.message };
        }
    }

    // Mostrar modal de pago WilCash - MEJORADO
    async mostrarModalPago(pedidoId, total) {
        this.cerrarModalPago()

        // Verificar si ya existe código para este pedido
        const codigoExistente = await this.obtenerCodigoDePedido(pedidoId);
        
        // Bloquear scroll antes de mostrar el modal
        this.bloquearScroll()

        const modal = document.createElement('div')
        modal.className = 'modal-auth wilcash-modal'
        modal.style.display = 'flex'
        modal.innerHTML = `
            <div class="auth-contenido wilcash-contenido">
                <button class="cerrar-auth" id="cerrarWilcash">&times;</button>
                
                <div class="wilcash-header">
                    <div class="wilcash-icon">💳</div>
                    <h2>WilCash - ${codigoExistente ? 'Código de Pago' : 'Confirmar Pago'}</h2>
                    <p>Total a pagar: <strong>$${total.toFixed(2)}</strong></p>
                    <p>Pedido ID: <strong>${pedidoId.slice(-8)}</strong></p>
                </div>

                <div class="wilcash-info">
                    <p>WilCash es tu sistema de pago confiable</p>
                    <p>${codigoExistente ? 'Tu código ya fue generado' : 'Genera un código único para realizar el pago'}</p>
                </div>

                <div class="wilcash-actions">
                    ${codigoExistente ? 
                        this.generarVistaCodigoExistente(codigoExistente) :
                        this.generarVistaGenerarCodigo()
                    }
                </div>

                <div class="wilcash-footer">
                    <p>¿Problemas con el pago? Contacta soporte: +57 322 376 5805</p>
                </div>
            </div>
        `

        document.body.appendChild(modal)

        // Event listeners
        modal.querySelector('#cerrarWilcash').addEventListener('click', () => {
            this.cerrarModalPago()
        })

        if (!codigoExistente) {
            modal.querySelector('#btnGenerarCodigo').addEventListener('click', async () => {
                await this.generarYGuardarCodigo(pedidoId, total, modal)
            })
        }

        // Cerrar al hacer click fuera
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.cerrarModalPago()
            }
        })

        // Prevenir scroll dentro del modal
        modal.addEventListener('wheel', (e) => {
            e.stopPropagation()
        })

        // Prevenir scroll con teclado
        modal.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageUp' || e.key === 'PageDown') {
                e.stopPropagation()
            }
        })
    }

    // Generar vista para código existente - NUEVO MÉTODO
    generarVistaCodigoExistente(codigoInfo) {
        const expiracion = new Date(codigoInfo.fecha_vencimiento);
        const ahora = new Date();
        const diferencia = expiracion - ahora;
        const horasRestantes = Math.max(0, Math.floor(diferencia / (1000 * 60 * 60)));

        return `
            <div class="codigo-container">
                <div class="codigo-display">
                    <h3>¡Tu Código de Pago!</h3>
                    <div class="codigo-numero">${codigoInfo.codigo}</div>
                    <p class="codigo-instruction">📸 Sácale captura a este código</p>
                    <p class="codigo-info">Estado: <strong>${codigoInfo.usado ? 'USADO' : 'ACTIVO'}</strong></p>
                    <p class="codigo-info">Expira en: ${horasRestantes} horas</p>
                </div>
                
                <div class="countdown-container">
                    <div class="countdown-title">⏰ Vence en:</div>
                    <div class="countdown-timer" id="countdownTimer">${horasRestantes}:00:00</div>
                </div>
                
                <div class="wilcash-advertencia">
                    <p>⚠️ Este código vencerá en ${horasRestantes} horas</p>
                    <p>💰 Preséntalo en cualquier punto WilCash</p>
                </div>
            </div>
        `;
    }

    // Generar vista para generar código - NUEVO MÉTODO
    generarVistaGenerarCodigo() {
        return `
            <button id="btnGenerarCodigo" class="btn-wilcash-generar">
                🎫 Generar Código WilCash
            </button>
            
            <div id="codigoContainer" class="codigo-container" style="display: none;">
                <div class="codigo-display">
                    <h3>¡Código Generado!</h3>
                    <div class="codigo-numero" id="codigoNumero"></div>
                    <p class="codigo-instruction">📸 Sácale captura a este código</p>
                    <p class="codigo-info">Preséntalo en cualquier punto WilCash</p>
                </div>
                
                <div class="countdown-container">
                    <div class="countdown-title">⏰ Vence en:</div>
                    <div class="countdown-timer" id="countdownTimer">24:00:00</div>
                </div>
                
                <div class="wilcash-advertencia">
                    <p>⚠️ Este código vencerá en 24 horas</p>
                    <p>💰 Preséntalo en cualquier punto WilCash</p>
                </div>
            </div>
        `;
    }

    // Generar y guardar código en BD - CORREGIDO
    async generarYGuardarCodigo(pedidoId, total, modal) {
        try {
            const btnGenerar = modal.querySelector('#btnGenerarCodigo')
            btnGenerar.textContent = 'Generando...'
            btnGenerar.disabled = true

            // Generar código único
            let codigoUnico
            let codigoExiste = true
            let intentos = 0

            while (codigoExiste && intentos < 10) {
                codigoUnico = this.generarCodigoUnico()
                
                // Verificar si el código ya existe
                const { data: codigoExistente, error } = await supabase
                    .from('wilcash_codigos')
                    .select('codigo')
                    .eq('codigo', codigoUnico)
                    .maybeSingle()

                if (error && error.code !== 'PGRST116') {
                    console.error('Error verificando código:', error)
                    continue
                }
                
                codigoExiste = !!codigoExistente
                intentos++
            }

            if (codigoExiste) {
                throw new Error('No se pudo generar código único después de 10 intentos')
            }

            // Guardar en base de datos - ADAPTADO A TU ESTRUCTURA
            const fechaVencimiento = this.calcularVencimiento()
            
            const { data, error } = await supabase
                .from('wilcash_codigos')
                .insert([
                    {
                        codigo: codigoUnico,
                        pedido_id: pedidoId,
                        monto: total,
                        fecha_vencimiento: fechaVencimiento,
                        usado: false
                    }
                ])
                .select()

            if (error) throw error

            console.log('✅ Código WilCash guardado:', data)

            // Mostrar código al usuario
            this.mostrarCodigoGenerado(codigoUnico, fechaVencimiento, modal)
            this.codigoGenerado = codigoUnico

            // Actualizar vista de pedidos
            this.actualizarVistaPedidos()

        } catch (error) {
            console.error('❌ Error generando código:', error)
            this.mostrarNotificacion('Error generando código: ' + error.message, 'error')
            
            const btnGenerar = modal.querySelector('#btnGenerarCodigo')
            btnGenerar.textContent = '🎫 Generar Código WilCash'
            btnGenerar.disabled = false
        }
    }

    // Mostrar código generado
    mostrarCodigoGenerado(codigo, fechaVencimiento, modal) {
        const codigoContainer = modal.querySelector('#codigoContainer')
        const codigoNumero = modal.querySelector('#codigoNumero')
        const countdownTimer = modal.querySelector('#countdownTimer')
        const btnGenerar = modal.querySelector('#btnGenerarCodigo')

        // Mostrar código
        codigoNumero.textContent = codigo
        codigoContainer.style.display = 'block'
        btnGenerar.style.display = 'none'

        // Iniciar cuenta regresiva
        this.iniciarCountdown(fechaVencimiento, countdownTimer)
        
        this.mostrarNotificacion('✅ Código generado correctamente', 'exito')
    }

    // Cuenta regresiva
    iniciarCountdown(fechaVencimiento, element) {
        const vencimiento = new Date(fechaVencimiento).getTime()

        this.timerInterval = setInterval(() => {
            const ahora = new Date().getTime()
            const distancia = vencimiento - ahora

            if (distancia < 0) {
                clearInterval(this.timerInterval)
                element.textContent = 'VENCIDO'
                element.style.color = '#e63946'
                return
            }

            const horas = Math.floor((distancia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
            const minutos = Math.floor((distancia % (1000 * 60 * 60)) / (1000 * 60))
            const segundos = Math.floor((distancia % (1000 * 60)) / 1000)

            element.textContent = `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`
        }, 1000)
    }

    // Actualizar vista de pedidos - NUEVO MÉTODO
    actualizarVistaPedidos() {
        console.log('🔄 Actualizando vista de pedidos...');
        // Disparar evento para actualizar pedidos
        const event = new CustomEvent('actualizarVistaPedidos');
        document.dispatchEvent(event);
    }

    // Cerrar modal
    cerrarModalPago() {
        const modal = document.querySelector('.wilcash-modal')
        if (modal) {
            modal.remove()
        }
        
        // Limpiar intervalos
        if (this.timerInterval) {
            clearInterval(this.timerInterval)
            this.timerInterval = null
        }
        
        // Restaurar scroll
        this.restaurarScroll()
    }

    // Mostrar notificación
    mostrarNotificacion(mensaje, tipo = 'info') {
        if (window.sistemaAuth && window.sistemaAuth.mostrarNotificacion) {
            window.sistemaAuth.mostrarNotificacion(mensaje, tipo)
        } else {
            const notificacion = document.createElement('div')
            notificacion.className = `notificacion-simple ${tipo}`
            notificacion.textContent = mensaje
            notificacion.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background: ${tipo === 'exito' ? '#00b894' : tipo === 'error' ? '#e63946' : '#007bff'};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                z-index: 10000;
                font-family: 'Poppins', sans-serif;
            `
            document.body.appendChild(notificacion)
            
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion)
                }
            }, 3000)
        }
    }
}

// Inicializar cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    window.wilcashSystem = new WilcashSystem()
    console.log('💳 Sistema WilCash inicializado - Adaptado a tu BD')
})