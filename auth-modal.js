// auth-modal.js
import { supabase } from './supabase-config.js'

export class ModalAuth {
    constructor(sistemaAuth) {
        this.sistemaAuth = sistemaAuth
        this.modal = null
        this.modalRecuperacion = null
        this.escapeHandler = null
        this.crearModal()
    }

    crearModal() {
        // Crear el HTML del modal
        this.modal = document.createElement('div')
        this.modal.className = 'modal-auth'
        this.modal.style.display = 'none'
        this.modal.innerHTML = `
            <div class="auth-contenido">
                <button class="cerrar-auth">&times;</button>
                
                <div class="auth-tabs">
                    <button class="tab-activo" data-tab="login">Iniciar Sesión</button>
                    <button data-tab="registro">Registrarse</button>
                </div>

                <!-- FORMULARIO LOGIN - MEJORADO CON LOADING -->
                <form id="formLogin" class="auth-form activo">
                    <input type="email" id="loginEmail" placeholder="Correo electrónico" required>
                    <input type="password" id="loginPassword" placeholder="Contraseña" required>
                    <button type="submit">Ingresar</button>
                    <a href="#" class="recuperar-link">¿Olvidaste tu contraseña?</a>
                </form>

                <!-- FORMULARIO REGISTRO - MEJORADO CON LOADING -->
                <form id="formRegistro" class="auth-form">
                    <input type="text" id="regNombre" placeholder="Nombre completo" required>
                    <input type="text" id="regUsuario" placeholder="Usuario (único)" required>
                    <input type="email" id="regEmail" placeholder="Correo electrónico" required>
                    <input type="password" id="regPassword" placeholder="Contraseña" required>
                    <button type="submit">Crear Cuenta</button>
                </form>
            </div>
        `

        document.body.appendChild(this.modal)
        this.configurarEventos()
    }

    configurarEventos() {
        // Cerrar modal - CON LIMPIEZA
        this.modal.querySelector('.cerrar-auth').addEventListener('click', () => {
            this.limpiarFormularios()
            this.cerrar()
        })
        
        // Cambiar entre tabs - CON LIMPIEZA
        this.modal.querySelectorAll('[data-tab]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.limpiarFormularios()
                this.cambiarTab(e.target.dataset.tab)
            })
        })

        // Formularios
        document.getElementById('formLogin').addEventListener('submit', (e) => this.login(e))
        document.getElementById('formRegistro').addEventListener('submit', (e) => this.registro(e))
        
        // Recuperación MEJORADO
        this.modal.querySelector('.recuperar-link').addEventListener('click', (e) => {
            e.preventDefault()
            this.mostrarRecuperacionPremium()
        })

        // Limpiar formularios cuando se cierra haciendo click fuera del modal
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.limpiarFormularios()
                this.cerrar()
            }
        })
    }

    // NUEVO MÉTODO: Limpiar todos los formularios
    limpiarFormularios() {
        // Limpiar formulario de login
        const formLogin = document.getElementById('formLogin')
        if (formLogin) {
            formLogin.reset()
            
            // Limpieza adicional para asegurar
            const emailInput = document.getElementById('loginEmail')
            const passwordInput = document.getElementById('loginPassword')
            if (emailInput) emailInput.value = ''
            if (passwordInput) passwordInput.value = ''
        }

        // Limpiar formulario de registro
        const formRegistro = document.getElementById('formRegistro')
        if (formRegistro) {
            formRegistro.reset()
            
            // Limpieza adicional
            const inputs = formRegistro.querySelectorAll('input')
            inputs.forEach(input => input.value = '')
        }

        // Limpiar formulario de recuperación si existe
        if (this.modalRecuperacion) {
            const emailRecuperacion = this.modalRecuperacion.querySelector('#emailRecuperacion')
            if (emailRecuperacion) emailRecuperacion.value = ''
            
            const mensajeRecuperacion = this.modalRecuperacion.querySelector('#mensajeRecuperacion')
            if (mensajeRecuperacion) {
                mensajeRecuperacion.style.display = 'none'
                mensajeRecuperacion.textContent = ''
            }
        }

        console.log('🧹 Formularios limpiados por seguridad')
    }

    mostrar() {
        // LIMPIAR FORMULARIOS ANTES DE MOSTRAR
        this.limpiarFormularios()
        this.modal.style.display = 'flex'
        this.limpiarModalRecuperacion()
    }

    cerrar() {
        // LIMPIAR FORMULARIOS AL CERRAR
        this.limpiarFormularios()
        this.modal.style.display = 'none'
    }

    cambiarTab(tab) {
        // Actualizar tabs
        this.modal.querySelectorAll('[data-tab]').forEach(t => t.classList.remove('tab-activo'))
        this.modal.querySelector(`[data-tab="${tab}"]`).classList.add('tab-activo')
        
        // Mostrar formulario correspondiente
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('activo'))
        document.getElementById(`form${tab.charAt(0).toUpperCase() + tab.slice(1)}`).classList.add('activo')
    }

    // MÉTODO MEJORADO PARA RECUPERACIÓN
    mostrarRecuperacionPremium() {
        if (this.modalRecuperacion && document.body.contains(this.modalRecuperacion)) {
            return;
        }

        // LIMPIAR FORMULARIOS PRINCIPALES
        this.limpiarFormularios()
        this.modal.style.display = 'none';
        
        this.modalRecuperacion = document.createElement('div');
        this.modalRecuperacion.className = 'modal-auth';
        this.modalRecuperacion.style.display = 'flex';
        this.modalRecuperacion.innerHTML = `
            <div class="auth-contenido">
                <button class="cerrar-auth" id="cerrarRecuperacion">&times;</button>
                <h2 style="color: #e63946; text-align: center; margin-bottom: 20px; font-size: 1.5rem;">Recuperar Contraseña</h2>
                <p style="text-align: center; color: #f2f2f2; margin-bottom: 25px; line-height: 1.5;">
                    Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                </p>
                <form id="formRecuperacion" class="auth-form activo" style="margin-top: 20px;">
                    <input type="email" id="emailRecuperacion" placeholder="Correo electrónico" required 
                           style="margin-bottom: 20px;">
                    <button type="submit" style="background: linear-gradient(135deg, #e63946, #007bff);">
                        Enviar Enlace de Recuperación
                    </button>
                </form>
                <div id="mensajeRecuperacion" style="display: none; text-align: center; margin-top: 15px; padding: 12px; border-radius: 8px; font-weight: 500;"></div>
            </div>
        `;

        document.body.appendChild(this.modalRecuperacion);

        // CONFIGURACIÓN DE EVENTOS MEJORADA
        const cerrarModalRecuperacion = () => {
            // LIMPIAR FORMULARIO DE RECUPERACIÓN
            const emailInput = this.modalRecuperacion.querySelector('#emailRecuperacion')
            if (emailInput) emailInput.value = ''
            
            const mensaje = this.modalRecuperacion.querySelector('#mensajeRecuperacion')
            if (mensaje) {
                mensaje.style.display = 'none'
                mensaje.textContent = ''
            }
            
            this.limpiarModalRecuperacion();
            this.mostrar();
        };

        const cerrarBtn = this.modalRecuperacion.querySelector('#cerrarRecuperacion');
        cerrarBtn.addEventListener('click', cerrarModalRecuperacion);

        const clickFueraHandler = (e) => {
            if (e.target === this.modalRecuperacion) {
                cerrarModalRecuperacion();
            }
        };
        this.modalRecuperacion.addEventListener('click', clickFueraHandler);

        this.escapeHandler = (e) => {
            if (e.key === 'Escape' && this.modalRecuperacion) {
                cerrarModalRecuperacion();
            }
        };
        document.addEventListener('keydown', this.escapeHandler);

        // Enviar formulario MEJORADO
        const form = this.modalRecuperacion.querySelector('#formRecuperacion');
        const mensaje = this.modalRecuperacion.querySelector('#mensajeRecuperacion');

        const submitHandler = async (e) => {
            e.preventDefault();
            const emailInput = this.modalRecuperacion.querySelector('#emailRecuperacion');
            const email = emailInput.value.trim();
            
            if (!email) {
                this.mostrarMensajeRecuperacion(mensaje, 'Por favor ingresa tu correo electrónico', 'error');
                return;
            }

            if (!this.validarEmail(email)) {
                this.mostrarMensajeRecuperacion(mensaje, 'Por favor ingresa un correo electrónico válido', 'error');
                return;
            }

            // MEJORA: Loading state en el botón
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Enviando...';
            submitBtn.disabled = true;

            await this.recuperarContrasenaPremium(email, mensaje, () => {
                // LIMPIAR DESPUÉS DE ENVIAR
                emailInput.value = ''
                this.limpiarModalRecuperacion();
            });

            // Restaurar botón después de 3 segundos
            setTimeout(() => {
                if (submitBtn && this.modalRecuperacion) {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            }, 3000);
        };

        form.addEventListener('submit', submitHandler);
    }

    // MÉTODO PARA LIMPIAR EL MODAL DE RECUPERACIÓN
    limpiarModalRecuperacion() {
        if (!this.modalRecuperacion) return;

        if (this.escapeHandler) {
            document.removeEventListener('keydown', this.escapeHandler);
            this.escapeHandler = null;
        }

        if (this.modalRecuperacion.parentNode) {
            this.modalRecuperacion.parentNode.removeChild(this.modalRecuperacion);
        }
        this.modalRecuperacion = null;
    }

    // MÉTODO MEJORADO PARA RECUPERACIÓN
    async recuperarContrasenaPremium(email, elementoMensaje, callbackCerrar) {
        try {
            console.log('Enviando enlace de recuperación a:', email);
            
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/actualizar-password.html'
            });
            
            if (error) {
                console.error('Error al enviar enlace:', error);
                this.mostrarMensajeRecuperacion(elementoMensaje, 'Error: ' + error.message, 'error');
                return;
            }
            
            console.log('Enlace de recuperación enviado correctamente');
            
            this.sistemaAuth.mostrarNotificacion('¡Revisa tu correo! Te enviamos un enlace para recuperar tu contraseña', 'info');
            
            if (callbackCerrar) {
                setTimeout(() => {
                    callbackCerrar();
                }, 500);
            }
            
        } catch (error) {
            console.error('Error inesperado:', error);
            this.mostrarMensajeRecuperacion(elementoMensaje, 'Error inesperado: ' + error.message, 'error');
        }
    }

    // MÉTODO PARA MOSTRAR MENSAJES EN EL MODAL DE RECUPERACIÓN
    mostrarMensajeRecuperacion(elemento, texto, tipo) {
        if (!elemento) return;
        
        elemento.textContent = texto;
        elemento.style.display = 'block';
        
        const estilos = {
            exito: {
                background: 'linear-gradient(135deg, #00b894, #00a085)',
                color: 'white',
                border: '1px solid #00b894'
            },
            error: {
                background: 'linear-gradient(135deg, #e63946, #d63031)',
                color: 'white',
                border: '1px solid #e63946'
            },
            info: {
                background: 'linear-gradient(135deg, #007bff, #0056b3)',
                color: 'white',
                border: '1px solid #007bff'
            }
        };
        
        Object.assign(elemento.style, estilos[tipo] || estilos.info);
        
        setTimeout(() => {
            if (elemento) {
                elemento.style.display = 'none';
                elemento.textContent = '';
            }
        }, 5000);
    }

    // VALIDACIÓN DE EMAIL
    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    // REGISTRO MEJORADO CON LOADING STATE
    async registro(e) {
        e.preventDefault()
        
        const form = e.target
        const inputs = form.querySelectorAll('input')
        
        // MEJORA: Loading state
        const submitBtn = form.querySelector('button[type="submit"]')
        const originalText = submitBtn.textContent
        submitBtn.textContent = 'Creando cuenta...'
        submitBtn.disabled = true
        
        const datos = {
            nombre_completo: inputs[0].value,
            usuario: inputs[1].value,
            correo: inputs[2].value,
            password: inputs[3].value
        }

        console.log('Datos del formulario:', datos)

        try {
            // Validar si el correo ya existe
            console.log('Verificando si el correo ya existe...')
            const { data: correoExistente, error: errorCorreo } = await supabase
                .from('usuarios')
                .select('correo')
                .eq('correo', datos.correo)
                .single()

            if (!errorCorreo && correoExistente) {
                this.sistemaAuth.mostrarNotificacion('Este correo ya está registrado', 'error')
                return
            }

            // 1. REGISTRAR EN AUTH
            console.log('Paso 1: Registrando en Authentication...')
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: datos.correo,
                password: datos.password,
                options: {
                    emailRedirectTo: window.location.origin + '/confirmacion-exitosa.html'
                }
            })

            if (authError) {
                console.error('ERROR en Authentication:', authError)
                this.sistemaAuth.mostrarNotificacion('Error: ' + authError.message, 'error')
                return
            }

            console.log('Authentication EXITOSO. User ID:', authData.user?.id)

            // 2. VERIFICAR QUE TENEMOS USER ID
            if (!authData.user?.id) {
                console.error('NO hay user ID después del registro Auth')
                this.sistemaAuth.mostrarNotificacion('Error al crear usuario', 'error')
                return
            }

            // 3. GUARDAR EN TABLA USUARIOS
            console.log('Paso 2: Guardando en tabla usuarios...')
            const { data: dbData, error: dbError } = await supabase
                .from('usuarios')
                .insert([
                    {
                        id: authData.user.id,
                        usuario: datos.usuario,
                        nombre_completo: datos.nombre_completo,
                        correo: datos.correo
                    }
                ])
                .select()

            if (dbError) {
                console.error('ERROR en tabla usuarios:', dbError)
                this.sistemaAuth.mostrarNotificacion('Error al guardar datos: ' + dbError.message, 'error')
                return
            }

            console.log('REGISTRO COMPLETO EXITOSO:', dbData)
            
            // ✅ LIMPIAR FORMULARIO DESPUÉS DE REGISTRO EXITOSO
            this.limpiarFormularios()
            
            this.sistemaAuth.mostrarNotificacion('¡Cuenta creada! Revisa tu correo para confirmar', 'exito')
            this.cerrar()

        } catch (error) {
            console.error('ERROR GENERAL:', error)
            this.sistemaAuth.mostrarNotificacion('Error inesperado: ' + error.message, 'error')
        } finally {
            // MEJORA: Restaurar botón siempre
            submitBtn.textContent = originalText
            submitBtn.disabled = false
        }
    }

    // LOGIN MEJORADO CON LOADING STATE
    async login(e) {
        e.preventDefault()
        
        // MEJORA: Loading state
        const form = e.target
        const submitBtn = form.querySelector('button[type="submit"]')
        const originalText = submitBtn.textContent
        submitBtn.textContent = 'Ingresando...'
        submitBtn.disabled = true
        
        const inputs = form.querySelectorAll('input')
        
        const credenciales = {
            email: inputs[0].value.trim(),
            password: inputs[1].value
        }

        console.log('Intentando login con:', credenciales)

        try {
            // PRIMERO verificar que el usuario existe en la tabla
            console.log('Buscando usuario en tabla...')
            const { data: usuarioEnTabla, error: errorTabla } = await supabase
                .from('usuarios')
                .select('*')
                .eq('correo', credenciales.email)
                .single()

            if (errorTabla) {
                console.error('Usuario NO encontrado en tabla:', errorTabla)
            } else {
                console.log('Usuario encontrado en tabla:', usuarioEnTabla)
            }

            // LUEGO intentar login
            console.log('Intentando autenticación...')
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email: credenciales.email,
                password: credenciales.password
            })

            if (authError) {
                console.error('Error en auth:', authError)
                this.sistemaAuth.mostrarNotificacion('Error: ' + authError.message, 'error')
                return
            }

            console.log('Login exitoso:', authData.user)
            
            // ✅ LIMPIAR FORMULARIO DESPUÉS DE LOGIN EXITOSO
            this.limpiarFormularios()
            
            // Notificar al sistema principal del login exitoso
            if (this.sistemaAuth && this.sistemaAuth.onLoginExitoso) {
                this.sistemaAuth.onLoginExitoso(authData.user, usuarioEnTabla)
            }

            this.sistemaAuth.mostrarNotificacion(`¡Bienvenido ${usuarioEnTabla?.usuario || authData.user.email.split('@')[0]}!`, 'exito')
            this.cerrar()

        } catch (error) {
            console.error('Error general:', error)
            this.sistemaAuth.mostrarNotificacion('Error inesperado: ' + error.message, 'error')
        } finally {
            // MEJORA: Restaurar botón siempre
            submitBtn.textContent = originalText
            submitBtn.disabled = false
        }
    }

    // MÉTODOS DE COMPATIBILIDAD
    mostrarRecuperacion() {
        this.mostrarRecuperacionPremium();
    }

    async recuperarContrasena(email) {
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/actualizar-password.html'
            })
            
            if (error) throw error
            
            this.sistemaAuth.mostrarNotificacion('¡Revisa tu correo! Te enviamos un enlace para recuperar tu contraseña', 'info')
        } catch (error) {
            this.sistemaAuth.mostrarNotificacion('Error: ' + error.message, 'error')
        }
    }
}