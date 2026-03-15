// ScreenMystery.js - VERSIÓN COMPLETA MEJORADA CON BUSCADOR PARA PELÍCULAS, SERIES Y ANIMES
const themeToggle = document.querySelector(".theme-toggle");
const body = document.body;
const sun = themeToggle?.querySelector(".sun");
const moon = themeToggle?.querySelector(".moon");

// 🔹 FUNCIÓN PARA APLICAR EL TEMA (IMPORTANTE: Se usa en todas las páginas)
function aplicarTema() {
    const temaGuardado = localStorage.getItem("theme");
    const esModoClaro = temaGuardado === "light";
    
    if (esModoClaro) {
        body.classList.add("light-mode");
        if (sun) sun.style.display = "none";
        if (moon) moon.style.display = "inline";
    } else {
        body.classList.remove("light-mode");
        if (sun) sun.style.display = "inline";
        if (moon) moon.style.display = "none";
    }
    console.log('🎨 Tema aplicado:', temaGuardado || 'dark');
}

// 🔹 ALTERNAR TEMA AL HACER CLIC
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isLight = !body.classList.contains("light-mode");
        
        if (isLight) {
            body.classList.add("light-mode");
            if (sun) sun.style.display = "none";
            if (moon) moon.style.display = "inline";
        } else {
            body.classList.remove("light-mode");
            if (sun) sun.style.display = "inline";
            if (moon) moon.style.display = "none";
        }
        
        // Guardar preferencia (esto persiste entre páginas)
        localStorage.setItem("theme", isLight ? "light" : "dark");
        console.log('🔄 Tema cambiado a:', isLight ? 'light' : 'dark');
    });
}

// 🔹 APLICAR TEMA AL CARGAR LA PÁGINA
document.addEventListener('DOMContentLoaded', () => {
    aplicarTema();
});

// 🔹 BASE DE DATOS COMPLETA PARA BÚSQUEDA RÁPIDA (PELÍCULAS, SERIES Y ANIMES)
const movieDatabase = [
    // ROMANCE
    { 
        id: 'culpa-nuestra', 
        title: 'Culpa Nuestra', 
        img: './Imagenes/romance/Culpa-Nuestra.jpeg', 
        author: 'Mercedes Ron', 
        year: '2023', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1kxWKtTV2I3uAVdKOGJ5-GaDW7omljlqL/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },
    { 
        id: 'apesar-de-ti', 
        title: 'A Pesar de Ti', 
        img: './Imagenes/romance/Apesar-de-Ti.jpeg', 
        author: 'Colleen Hoover', 
        year: '2023', 
        price: '11.99', 
        video: 'https://drive.google.com/file/d/1KWsAw99vPPT4e_5zI9IYkaD9yhP-0kVJ/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },
    { 
        id: 'como-si-fuera-primera-vez', 
        title: 'Como Si Fuera la Primera Vez', 
        img: './Imagenes/romance/Como-Si-Fuera-la-Primera-vez.jpg', 
        author: 'Adam Sandler, Drew Barrymore', 
        year: '2004', 
        price: '9.99', 
        video: 'https://drive.google.com/file/d/1Qz9aYc9rdpq4i1Sf95JJOdOnB4-l913W/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },
    { 
        id: 'desconocidos', 
        title: 'Desconocidos', 
        img: './Imagenes/romance/Desconocidos.jpg', 
        author: 'Andrew Haigh', 
        year: '2023', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1ew63pimkcJ-LDDn0b5Aes8sDSpRlYe91/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },
    { 
        id: 'descubriendo-amor', 
        title: 'Descubriendo el Amor', 
        img: './Imagenes/romance/Descubriendo-el-Amor.jpg', 
        author: 'Director Desconocido', 
        year: '2022', 
        price: '10.99', 
        video: 'https://drive.google.com/file/d/1A11XdwqhjqJNqKV8VFgGhLJYpgWeJXKq/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },
    { 
        id: 'idea-de-ti', 
        title: 'La Idea de Ti', 
        img: './Imagenes/romance/La-Idea-de-Ti.png', 
        author: 'Amazon Original', 
        year: '2024', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/14puUk1hAkUHGnZqaOiLjBogjk14xqtPX/preview',
        genre: 'romance',
        tipo: 'pelicula'
    },

    // COMEDIA
    { 
        id: 'shrek', 
        title: 'Shrek', 
        img: './Imagenes/comedia/Shrek.jpeg', 
        author: 'Andrew Adamson, Vicky Jenson', 
        year: '2001', 
        price: '11.99', 
        video: 'https://drive.google.com/file/d/11Hl5peW9kOF2ObIe8UfxqeY9fvRKAPLY/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },
    { 
        id: 'supercool', 
        title: 'Supercool', 
        img: './Imagenes/comedia/Supercool.jpeg', 
        author: 'Greg Mottola', 
        year: '2007', 
        price: '10.99', 
        video: 'https://drive.google.com/file/d/1lv_wwuiFUu8XzEL7yTbW6bU86y9quR4X/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },
    { 
        id: 'que-paso-ayer', 
        title: '¿Qué Pasó Ayer?', 
        img: './Imagenes/comedia/Qué pasó ayer.jpg', 
        author: 'Todd Phillips', 
        year: '2009', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1a1HgDGEiEVdabu9lkD7ueNAH38ixMINr/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },
    { 
        id: 'malditos-vecinos', 
        title: 'Malditos Vecinos', 
        img: './Imagenes/comedia/Malditos vecinos.jpeg', 
        author: 'Nicholas Stoller', 
        year: '2014', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1iq2rDt2pIS_pB-8JIRpgQB4gZfTOLFWT/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },
    { 
        id: 'como-perder-chico', 
        title: 'Como Perder a un Chico en 10 Días', 
        img: './Imagenes/comedia/Como perder a un chico en 10 días.jpeg', 
        author: 'Donald Petrie', 
        year: '2003', 
        price: '9.99', 
        video: 'https://drive.google.com/file/d/1zwPw3uwDI7RlqFvtuy2rqtPMxLEfT9ld/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },
    { 
        id: 'cazafantasmas', 
        title: 'Los Cazafantasmas', 
        img: './Imagenes/comedia/Los Cazafantasmas.jpeg', 
        author: 'Ivan Reitman', 
        year: '1984', 
        price: '8.99', 
        video: 'https://drive.google.com/file/d/1vq0yOBZlyh_V94W97RLHjLlCggvtebeL/preview',
        genre: 'comedia',
        tipo: 'pelicula'
    },

    // FICCIÓN
    { 
        id: 'gigantes-acero', 
        title: 'Gigantes de Acero', 
        img: './Imagenes/ficcion/Gigantes de Acero.jpeg', 
        author: 'Shawn Levy', 
        year: '2011', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1sqggwlKs5VflLgRqFx8H7Afy2HdevGoo/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },
    { 
        id: '4-fantasticos', 
        title: 'Los 4 Fantásticos', 
        img: './Imagenes/ficcion/los 4 fantasticos.jpeg', 
        author: 'Josh Trank', 
        year: '2015', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1uoG41EpB4pQHG4x_rgPpM-So7YtwXYZT/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },
    { 
        id: 'superman', 
        title: 'Superman', 
        img: './Imagenes/ficcion/Superman.jpeg', 
        author: 'Zack Snyder', 
        year: '2013', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1AluiDjLfGrk4YKDwx3OZLkZiihHdw-KY/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },
    { 
        id: 'torque', 
        title: 'Torque', 
        img: './Imagenes/ficcion/Torque.jpeg', 
        author: 'Joseph Kahn', 
        year: '2004', 
        price: '11.99', 
        video: 'https://drive.google.com/file/d/1b0WdBhlXwKNGBMZekjoYuzg76Daw45q_/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },
    { 
        id: 'transformers', 
        title: 'Transformers', 
        img: './Imagenes/ficcion/Transformers.jpeg', 
        author: 'Michael Bay', 
        year: '2007', 
        price: '16.99', 
        video: 'https://drive.google.com/file/d/1eOdcmlfcoou_NiWLzQE7f5RKbQ3Sp-zh/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },
    { 
        id: 'yo-robot', 
        title: 'Yo Robot', 
        img: './Imagenes/ficcion/Yo Robot.jpeg', 
        author: 'Alex Proyas', 
        year: '2004', 
        price: '14.49', 
        video: 'https://drive.google.com/file/d/1cZcDBy6hBmuHHp94kVsMzvvozAhywHiC/preview',
        genre: 'ficcion',
        tipo: 'pelicula'
    },

    // ACCIÓN
    { 
        id: 'accion-policial', 
        title: 'Acción Policial', 
        img: './Imagenes/accion/Accion Policial.jpeg', 
        author: 'Jean-François Richet', 
        year: '2023', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1F2-yQq1_Etp6JwL9hgsz0sJn9RUnfG1J/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },
    { 
        id: 'exterminador', 
        title: 'El Exterminador', 
        img: './Imagenes/accion/El Exterminador.jpg', 
        author: 'David Ayer', 
        year: '2023', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/10gzRMeD0FUfnK_sQJF0ZHLyc_wAa6iMc/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },
    { 
        id: 'francotirador', 
        title: 'El Francotirador', 
        img: './Imagenes/accion/El Francotirador.jpeg', 
        author: 'Clint Eastwood', 
        year: '2014', 
        price: '13.49', 
        video: 'https://drive.google.com/file/d/1mmt6TV-yKZ17rOSE5k9yl-J6Q9ibH3va/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },
    { 
        id: 'mision-rescate', 
        title: 'Misión de Rescate', 
        img: './Imagenes/accion/Misión de Rescate.jpeg', 
        author: 'Sam Hargrave', 
        year: '2020', 
        price: '11.99', 
        video: 'https://drive.google.com/file/d/1wXld_D6QAnCG8U081f3lIVFRengJ1iG4/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },
    { 
        id: 'mision-imposible', 
        title: 'Misión Imposible 8 - Sentencia Final', 
        img: './Imagenes/accion/Misión Imposible 8 - Sentencia Final.jpeg', 
        author: 'Christopher McQuarrie', 
        year: '2025', 
        price: '16.99', 
        video: 'https://drive.google.com/file/d/1iuh27iBr3ZF0ZRlruidaNhMFcW9jtLu9/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },
    { 
        id: 'venganza-estambul', 
        title: 'Venganza Conexión Estambul', 
        img: './Imagenes/accion/Venganza Conexión Estambul.jpeg', 
        author: 'Daniel Zirilli', 
        year: '2023', 
        price: '12.49', 
        video: 'https://drive.google.com/file/d/1DgR2-vlh0IBZPmpLNbtmcJXvxIRS24_x/preview',
        genre: 'accion',
        tipo: 'pelicula'
    },

    // TERROR
    { 
        id: 'annabelle', 
        title: 'Annabelle', 
        img: './Imagenes/terror/Annabelle.jpeg', 
        author: 'John R. Leonetti', 
        year: '2014', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1D4CftFwpe8eoBmSop3xJGThyJrv-EyFG/preview',
        genre: 'terror',
        tipo: 'pelicula'
    },
    { 
        id: 'it', 
        title: 'It', 
        img: './Imagenes/terror/It.jpeg', 
        author: 'Andy Muschietti', 
        year: '2017', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1ribZZvLh9hNZhg-o39XuWv0BLkNoqt2D/preview',
        genre: 'terror',
        tipo: 'pelicula'
    },
    { 
        id: 'juega-conmigo', 
        title: 'Juega Conmigo', 
        img: './Imagenes/terror/Juega Conmigo.jpeg', 
        author: 'Silvina Schnicer', 
        year: '2023', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/10zCSJzPtwe-Mof6UsEmdS7B4E-kRve20/preview',
        genre: 'terror',
        tipo: 'pelicula'
    },
    { 
        id: 'maldicion-chucky', 
        title: 'La Maldición de Chucky', 
        img: './Imagenes/terror/La Maldicion de Chucky.jpeg', 
        author: 'Don Mancini', 
        year: '2013', 
        price: '11.99', 
        video: 'https://drive.google.com/file/d/1BJJY0mkz8Q0cyR8lIyg5pM2dPS-1Z_LP/preview',
        genre: 'terror',
        tipo: 'pelicula'
    },
    { 
        id: 'pesadilla-infierno', 
        title: 'Pesadilla en el Infierno', 
        img: './Imagenes/terror/Pesadilla en el Infierno.jpeg', 
        author: 'Eli Roth', 
        year: '2023', 
        price: '13.49', 
        video: 'https://drive.google.com/file/d/1c3C4DwvMcLN2IRauFvMjl3f3VZUtTitd/preview',
        genre: 'terror',
        tipo: 'pelicula'
    },
    { 
        id: 'freddy-krueger', 
        title: 'Freddy Krueger', 
        img: './Imagenes/terror/Freddy Krueguer.jpeg', 
        author: 'Wes Craven', 
        year: '1984', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1QcLCYJy2H9r5lPUZP57zRbkbr1GTIUKM/preview',
        genre: 'terror',
        tipo: 'pelicula'
    }
];

// 🆕 BASE DE DATOS DE SERIES
const seriesDatabase = [
    // DRAMA
    { 
        id: 'soprano', 
        title: 'Los Soprano', 
        img: './Series/Drama/Los Soprano.jpg', 
        author: 'David Chase', 
        year: '1999', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1VD4e4EMxSq8Vyrn--enJpchBmmRzCeCA/preview',
        genre: 'drama',
        tipo: 'serie'
    },
    { 
        id: 'peaky-blinders', 
        title: 'Peaky Blinders', 
        img: './Series/Drama/Peaky Blinders.jpg', 
        author: 'Steven Knight', 
        year: '2013', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1W0xm_dqYk3DmrdMlrYMWgEaZJDGt_A_v/preview',
        genre: 'drama',
        tipo: 'serie'
    },
    { 
        id: 'vikingos', 
        title: 'Vikingos', 
        img: './Series/Drama/Vikingos.jpg', 
        author: 'Michael Hirst', 
        year: '2013', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1pgF3ueDPY0NpwqYnEr408i-BDkyEHASO/preview',
        genre: 'drama',
        tipo: 'serie'
    },
    { 
        id: 'euforia', 
        title: 'Euforia', 
        img: './Series/Drama/Euforia.jpg', 
        author: 'Sam Levinson', 
        year: '2019', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1HaCBW7Y1mL8GVMaUtAnYWRPcZ8wy1Pzn/preview',
        genre: 'drama',
        tipo: 'serie'
    },
    { 
        id: 'sucesion', 
        title: 'Sucesión', 
        img: './Series/Drama/Sucesion.jpg', 
        author: 'Jesse Armstrong', 
        year: '2018', 
        price: '15.49', 
        video: 'https://drive.google.com/file/d/1ZOeLtQ1Gm_Vw8Mq6sECLKUfRQeSIzIuq/preview',
        genre: 'drama',
        tipo: 'serie'
    },
    { 
        id: 'juego-tronos', 
        title: 'Juego de Tronos', 
        img: './Series/Drama/Juego de Tronos.jpg', 
        author: 'David Benioff y D.B. Weiss', 
        year: '2011', 
        price: '16.99', 
        video: 'https://drive.google.com/file/d/1tiwwnoLr9G_InKSZJjVDqsjpndUjk-Rx/preview',
        genre: 'drama',
        tipo: 'serie'
    },

    // SUSPENSO
    { 
        id: 'oscuro', 
        title: 'Oscuro', 
        img: './Series/Suspenso/Oscuro.jpg', 
        author: 'Baran bo Odar y Jantje Friese', 
        year: '2017', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1YxlN8dDt8y_h8BBjiEShXDRAHPMvHG82/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },
    { 
        id: 'casa-papel', 
        title: 'La Casa de Papel', 
        img: './Series/Suspenso/La Casa de Papel.jpg', 
        author: 'Álex Pina', 
        year: '2017', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/174Y7ncB-cTnxr1JlakKm0sTkoS9OXGMp/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },
    { 
        id: 'tu', 
        title: 'Tú', 
        img: './Series/Suspenso/Tu.jpg', 
        author: 'Greg Berlanti y Sera Gamble', 
        year: '2018', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/18fe0KD69ovYDYKRduCsvhi8jJSQnDElN/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },
    { 
        id: 'dexter', 
        title: 'Dexter', 
        img: './Series/Suspenso/Dexter.jpg', 
        author: 'James Manos Jr.', 
        year: '2006', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1decR6CYFPaCF_SeSYDJRJWuanRGHgHdg/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },
    { 
        id: 'detective-verdadero', 
        title: 'Detective Verdadero', 
        img: './Series/Suspenso/Detective Verdadero.jpg', 
        author: 'Nic Pizzolatto', 
        year: '2014', 
        price: '14.49', 
        video: 'https://drive.google.com/file/d/1_sZvfwn59tIXaGtPUkYuEOWP_XNHvxjN/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },
    { 
        id: 'inocente', 
        title: 'El Inocente', 
        img: './Series/Suspenso/El Inocente.jpg', 
        author: 'Oriol Paulo', 
        year: '2021', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1Bn9c92Ev8srd-F3EWtG6EVF6eD1F8su3/preview',
        genre: 'suspenso',
        tipo: 'serie'
    },

    // TERROR
    { 
        id: 'marianne', 
        title: 'Marianne', 
        img: './Series/Terror/Marianne.png', 
        author: 'Samuel Bodin', 
        year: '2019', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1YqpOZwNhInofX410wtXHgPh5WCBjtxVZ/preview',
        genre: 'terror',
        tipo: 'serie'
    },
    { 
        id: 'historias-horror', 
        title: 'Historias de Horror Americanas', 
        img: './Series/Terror/Historias de Horror Americanas.jpg', 
        author: 'Ryan Murphy y Brad Falchuk', 
        year: '2011', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1hZSDVlPwaXsx7UtEk2gtjYdpLmShbCv5/preview',
        genre: 'terror',
        tipo: 'serie'
    },
    { 
        id: 'muertos-vivientes', 
        title: 'Los Muertos Vivientes', 
        img: './Series/Terror/Los Muertos Vivientes.jpg', 
        author: 'Frank Darabont', 
        year: '2010', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1G2JmC99A22I7yYevf-ZKsFR9y25p3623/preview',
        genre: 'terror',
        tipo: 'serie'
    },
    { 
        id: 'cosas-extrañas', 
        title: 'Cosas Extrañas', 
        img: './Series/Terror/Cosas Extrañas.jpg', 
        author: 'Los Hermanos Duffer', 
        year: '2016', 
        price: '16.49', 
        video: 'https://drive.google.com/file/d/1EuB7H92c6tV-9eKdB4dKcLouPzjtKZVV/preview',
        genre: 'terror',
        tipo: 'serie'
    },
    { 
        id: 'gabinete-curiosidades', 
        title: 'El Gabinete de Curiosidades de Guillermo del Toro', 
        img: './Series/Terror/El Gabinete de Curiosidades de Guillermo del Toro.jpg', 
        author: 'Guillermo del Toro', 
        year: '2022', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1AorsCJIXQSPjesWO08K-k2WIcHxO0LZT/preview',
        genre: 'terror',
        tipo: 'serie'
    },
    { 
        id: 'archivo-81', 
        title: 'Archivo 81', 
        img: './Series/Terror/Archivo 81.jpg', 
        author: 'Rebecca Sonnenshine', 
        year: '2022', 
        price: '13.49', 
        video: 'https://drive.google.com/file/d/1BJFWcZAY5cpAAdAPbPEdOkoO9PjReF2I/preview',
        genre: 'terror',
        tipo: 'serie'
    },

    // ROMANCE
    { 
        id: 'bridgerton', 
        title: 'Los Bridgerton', 
        img: './Series/Romance/Los Bridgerton.jpg', 
        author: 'Chris Van Dusen', 
        year: '2020', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/15tj52fhSn64F09snZPKQ6BnoQIO7akes/preview',
        genre: 'romance',
        tipo: 'serie'
    },
    { 
        id: 'emily-paris', 
        title: 'Emily en París', 
        img: './Series/Romance/Emily en París.jpg', 
        author: 'Darren Star', 
        year: '2020', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1PNqmulTuX6Sjezk8816R0O3Aj8m_9bDY/preview',
        genre: 'romance',
        tipo: 'serie'
    },
    { 
        id: 'personas-normales', 
        title: 'Personas Normales', 
        img: './Series/Romance/Personas Normales.jpg', 
        author: 'Lenny Abrahamson y Hettie Macdonald', 
        year: '2020', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1p6FcW_y4KkqGD-8VVvdRV7tKFEEbUULK/preview',
        genre: 'romance',
        tipo: 'serie'
    },
    { 
        id: 'gambito-dama', 
        title: 'Gambito de Dama', 
        img: './Series/Romance/Gambito de Dama.jpg', 
        author: 'Scott Frank y Allan Scott', 
        year: '2020', 
        price: '14.49', 
        video: 'https://drive.google.com/file/d/1RVjqruC3aG4cNQvwwGD__FnsGr6eLIp2/preview',
        genre: 'romance',
        tipo: 'serie'
    },
    { 
        id: 'rompecorazones', 
        title: 'Rompecorazones', 
        img: './Series/Romance/Rompecorazones.jpg', 
        author: 'Alice Oseman', 
        year: '2022', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1b0ORnBuAwW6E6SpQqAgrg9lCUMfjHBzN/preview',
        genre: 'romance',
        tipo: 'serie'
    },
    { 
        id: 'anatomia-grey', 
        title: 'Anatomía de Grey', 
        img: './Series/Romance/Anatomía de Grey.webp', 
        author: 'Shonda Rhimes', 
        year: '2005', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1auVNIncywn3wjEGV97NTWdPCPD8y1z6w/preview',
        genre: 'romance',
        tipo: 'serie'
    },

    // CIENCIA FICCIÓN
    { 
        id: 'espejo-negro', 
        title: 'Espejo Negro', 
        img: './Series/Ciencia Ficción/Espejo Negro.jpg', 
        author: 'Charlie Brooker', 
        year: '2011', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/12YgVoUd4m06noZLoHwvkDSh15lyyGbXm/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    },
    { 
        id: 'mandaloriano', 
        title: 'El Mandaloriano', 
        img: './Series/Ciencia Ficción/El Mandaloriano.jpg', 
        author: 'Jon Favreau', 
        year: '2019', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/1Zng7CHcHnJ8lES8hyhpxMxxdwL4O7RzK/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    },
    { 
        id: 'viaje-estrellas', 
        title: 'Viaje a las Estrellas: Descubrimiento', 
        img: './Series/Ciencia Ficción/Viaje a las Estrellas Descubrimiento.webp', 
        author: 'Bryan Fuller y Alex Kurtzman', 
        year: '2017', 
        price: '14.49', 
        video: 'https://drive.google.com/file/d/1HwHaRLeJCC9cHLwvsrFX3Cj32BeFJvIh/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    },
    { 
        id: 'doctor-who', 
        title: 'Doctor Who', 
        img: './Series/Ciencia Ficción/Doctor Who.webp', 
        author: 'Russell T Davies', 
        year: '2005', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1lVWgKwovuyikyIvlGzv9tDhdzgQitxr6/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    },
    { 
        id: 'separacion', 
        title: 'Separación', 
        img: './Series/Ciencia Ficción/Separacion.jpg', 
        author: 'Dan Erickson', 
        year: '2022', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1OCnKGnAiRFe6pV2GGN2i_SaumRpmbh7M/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    },
    { 
        id: 'consecuencias', 
        title: 'Consecuencias', 
        img: './Series/Ciencia Ficción/Consecuencias.avif', 
        author: 'Graham Wagner y Geneva Robertson-Dworet', 
        year: '2024', 
        price: '15.49', 
        video: 'https://drive.google.com/file/d/1fv7hoY3KN5A3c6d9tum1MG4zuOtA4qQ_/preview',
        genre: 'ciencia-ficcion',
        tipo: 'serie'
    }
];

// 🆕 BASE DE DATOS DE ANIMES
const animesDatabase = [
    { 
        id: 'fullmetal', 
        title: 'Fullmetal Alchemist Brotherhood', 
        img: './Anime/Fullmetal Alchemist Brotherhood.jpg', 
        author: 'Hiromu Arakawa', 
        year: '2009', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1zsXctRwZGayr7pZg5COZHQs9hX3SShkK/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'ataque-titanes', 
        title: 'Ataque a los Titanes (Shingeki no Kyojin)', 
        img: './Anime/Ataque a los Titanes.jpg', 
        author: 'Hajime Isayama', 
        year: '2013', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/18vRGmwR_-jYVdI-PQSoliV2gSvd5pQw0/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'death-note', 
        title: 'Death Note', 
        img: './Anime/Death Note.jpg', 
        author: 'Tsugumi Ohba', 
        year: '2006', 
        price: '12.99', 
        video: 'https://drive.google.com/file/d/1z_czPg_Pe5Mb8CjWiB8osS1IT8oDSvQy/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'cowboy-bebop', 
        title: 'Cowboy Bebop', 
        img: './Anime/Cowboy Bebop.jpg', 
        author: 'Hajime Yatate', 
        year: '2006', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1lTJzMuhnh5MgK-HFu2yG6M8vJSdgibXv/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'steins-gate', 
        title: 'Steins;Gate', 
        img: './Anime/Steins;Gate.jpg', 
        author: 'Nic Pizzolatto', 
        year: '1998', 
        price: '14.49', 
        video: 'https://drive.google.com/file/d/1N6Qfp0N1x_gQ3V950z9QPQgX0a-nkFMN/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'one-piece', 
        title: 'One Piece', 
        img: './Anime/One Piece.jpg', 
        author: 'Eiichirō Oda', 
        year: '1999', 
        price: '16.99', 
        video: 'https://drive.google.com/file/d/1p6il2tDTVods9d_a8uVjqwOPn_KNnY0D/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'code-geass', 
        title: 'Code Geass', 
        img: './Anime/Code Geass Lelouch of the Rebellion.jpg', 
        author: 'Ichirō Ōkouchi', 
        year: '2006', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/11SC3Nkw4vbKj2aQaJP_viQeWZeh_Sdp6/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'hunter-x-hunter', 
        title: 'Hunter x Hunter', 
        img: './Anime/Hunter x Hunter.jpg', 
        author: 'Yoshihiro Togashi', 
        year: '2011', 
        price: '15.49', 
        video: 'https://drive.google.com/file/d/1F0Geq356941BHYSpZuhTQ3Xa-20xoZzy/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'evangelion', 
        title: 'Neon Genesis Evangelion', 
        img: './Anime/Neon Genesis Evangelion.jpg', 
        author: 'Hideaki Anno', 
        year: '1995', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1AGyC9e1I6x3dFb0yHO76pM_bYCElnR_a/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'dragon-ball-z', 
        title: 'Dragon Ball Z', 
        img: './Anime/Dragon Ball Z.jpg', 
        author: 'Akira Toriyama', 
        year: '1989', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1DM9OB_aHtkU0QCXgb3hEO2lLaM8ncIxv/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'monster', 
        title: 'Monster', 
        img: './Anime/Monster.jpg', 
        author: 'Naoki Urasawa', 
        year: '2004', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1oZGmOzLP4E9mRPyiAJTDaB2z6PBOWTdJ/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'haikyu', 
        title: 'Haikyu Los Ases del Vóley', 
        img: './Anime/Haikyu Los Ases del Voley.jpg', 
        author: 'Haruichi Furudate', 
        year: '2014', 
        price: '13.49', 
        video: 'https://drive.google.com/file/d/1bNG0yA4uF_GZFQOi8TsP6wm3JYutGnPA/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'demon-slayer', 
        title: 'Demon Slayer: Kimetsu no Yaiba', 
        img: './Anime/Demon Slayer Kimetsu no Yaiba.jpg', 
        author: 'Koyoharu Gotōge', 
        year: '2019', 
        price: '15.99', 
        video: 'https://drive.google.com/file/d/11POtSLucmpxbys2myy_OkAALjOdbpUnc/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'jujutsu-kaisen', 
        title: 'Jujutsu Kaisen', 
        img: './Anime/Jujutsu Kaisen.jpg', 
        author: 'Gege Akutami', 
        year: '2020', 
        price: '14.99', 
        video: 'https://drive.google.com/file/d/1l0n6e9A_SZlvV4b3dviE8NiDl1zAn9_d/preview',
        genre: 'animes',
        tipo: 'anime'
    },
    { 
        id: 'spy-family', 
        title: 'Spy x Family', 
        img: './Anime/Spy x Family.jpg', 
        author: 'Tatsuya Endō', 
        year: '2022', 
        price: '13.99', 
        video: 'https://drive.google.com/file/d/1-oDSBR8StjIBkB9OQ5qNhGPb1gnixgtt/preview',
        genre: 'animes',
        tipo: 'anime'
    }
];

// 🔹 BÚSQUEDA MEJORADA PARA PELÍCULAS, SERIES Y ANIMES
class SearchManagerInicio {
    constructor() {
        this.allResults = [];
        this.init();
    }

    init() {
        const searchInput = document.querySelector('.search-input');
        const searchForm = document.querySelector('.search-form');
        
        if (searchInput) {
            // Búsqueda en tiempo real con debounce
            searchInput.addEventListener('input', this.debounce((e) => {
                this.handleSearchInput(e.target.value);
            }, 300));
            
            if (searchForm) {
                searchForm.addEventListener('submit', (e) => this.handleSearchSubmit(e));
            }
            
            console.log('🔍 Buscador de inicio activado - Películas, Series y Animes');
        }

        const viewMoreBtn = document.getElementById('viewMoreBtn');
        if (viewMoreBtn) {
            viewMoreBtn.addEventListener('click', () => this.handleViewMore());
        }
    }

    // Debounce para mejor rendimiento
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    handleSearchInput(searchTerm) {
        const searchForm = document.querySelector('.search-form');
        if (searchForm) {
            if (searchTerm.length > 0) {
                searchForm.style.borderColor = '#007bff';
                searchForm.style.boxShadow = '0 0 15px rgba(0, 123, 255, 0.4)';
                this.performSearch(searchTerm);
            } else {
                searchForm.style.borderColor = '#e63946';
                searchForm.style.boxShadow = '0 0 10px #007bff40';
                this.hideResults();
            }
        }
    }

    performSearch(searchTerm) {
        const searchLower = searchTerm.toLowerCase().trim();
        
        console.log(`🔍 Buscando por INICIO: "${searchLower}"`);
        
        // 🆕 BUSCAR EN LOS 3 TIPOS DE CONTENIDO POR INICIO DEL TÍTULO
        const peliculasResults = movieDatabase.filter(item => 
            item.title.toLowerCase().startsWith(searchLower)
        );

        const seriesResults = seriesDatabase.filter(item => 
            item.title.toLowerCase().startsWith(searchLower)
        );

        const animesResults = animesDatabase.filter(item => 
            item.title.toLowerCase().startsWith(searchLower)
        );

        // Combinar todos los resultados
        this.allResults = [
            ...peliculasResults,
            ...seriesResults,
            ...animesResults
        ];

        console.log(`📊 Resultados encontrados: ${this.allResults.length}`);

        // Mostrar resultados (máximo 6)
        this.displayResults(this.allResults.slice(0, 6));
    }

    displayResults(results) {
        const resultsSection = document.getElementById('searchResults');
        const resultsContainer = document.getElementById('resultsContainer');
        const resultsTitle = document.getElementById('resultsTitle');
        const viewMoreBtn = document.getElementById('viewMoreBtn');

        if (results.length === 0) {
            resultsContainer.innerHTML = `
                <div class="no-results">
                    <p>No se encontraron resultados que empiecen con "${document.querySelector('.search-input').value}"</p>
                    <p>Intenta con otras palabras clave.</p>
                </div>
            `;
            resultsTitle.textContent = 'Resultados de búsqueda';
            viewMoreBtn.style.display = 'none';
        } else {
            resultsContainer.innerHTML = results.map(item => `
                <figure class="search-result-card" 
                        data-title="${item.title}" 
                        data-img="${item.img}" 
                        data-author="${item.author}" 
                        data-year="${item.year}" 
                        data-price="${item.price}" 
                        data-video="${item.video}"
                        data-genre="${item.genre}"
                        data-tipo="${item.tipo}">
                    <div class="content-type-badge ${item.tipo}">
                        ${this.getTipoTexto(item.tipo)}
                    </div>
                    <img src="${item.img}" alt="${item.title}" onerror="this.src='./Imagenes/cuadro.jpeg'">
                    <figcaption>${item.title}</figcaption>
                </figure>
            `).join('');

            resultsTitle.textContent = `Resultados para "${document.querySelector('.search-input').value}" (${results.length} de ${this.allResults.length})`;
            
            if (this.allResults.length > 6) {
                viewMoreBtn.style.display = 'block';
                viewMoreBtn.textContent = `Ver más resultados (${this.allResults.length - 6} más)`;
            } else {
                viewMoreBtn.style.display = 'none';
            }

            this.addCardEventListeners();
        }

        resultsSection.style.display = 'block';
    }

    getTipoTexto(tipo) {
        const tipos = {
            'pelicula': '🎬 Película',
            'serie': '📺 Serie', 
            'anime': '🇯🇵 Anime'
        };
        return tipos[tipo] || tipo;
    }

    // 🆕 NAVEGACIÓN EXACTA: Abre solo la sección específica y muestra la tarjeta
    addCardEventListeners() {
        const cards = document.querySelectorAll('.search-result-card');
        cards.forEach(card => {
            card.addEventListener('click', () => {
                const tipo = card.dataset.tipo;
                const genre = card.dataset.genre;
                const title = card.dataset.title;
                
                console.log(`🎯 Navegando a: ${tipo} - ${genre} - ${title}`);
                
                if (tipo && genre && title) {
                    // 🎯 NAVEGACIÓN EXACTA CON PARÁMETROS OPTIMIZADOS
                    let sectionParam = genre;
                    let tipoParam = tipo + 's';
                    
                    // 🆕 CASO ESPECIAL PARA ANIMES
                    if (tipo === 'anime') {
                        sectionParam = 'animes'; // Usar 'animes' como section para animes
                        tipoParam = 'animes';
                    }
                    
                    const urlParams = new URLSearchParams({
                        tipo: tipoParam,
                        section: sectionParam,
                        highlight: title,
                        expand: 'true',
                        fromSearch: 'true' // Nueva bandera para tracking
                    });
                    
                    const url = `./Catalogo.html?${urlParams.toString()}`;
                    console.log(`🔗 Navegando a: ${url}`);
                    
                    window.location.href = url;
                }
            });
        });
    }

    handleViewMore() {
        const searchTerm = document.querySelector('.search-input').value;
        window.location.href = `./Catalogo.html?search=${encodeURIComponent(searchTerm)}`;
    }

    handleSearchSubmit(e) {
        e.preventDefault();
        const searchInput = document.querySelector('.search-input');
        const searchTerm = searchInput.value.trim();
        
        if (searchTerm) {
            this.performSearch(searchTerm);
        } else {
            const searchForm = document.querySelector('.search-form');
            searchForm.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                searchForm.style.animation = '';
            }, 500);
        }
    }

    hideResults() {
        const resultsSection = document.getElementById('searchResults');
        resultsSection.style.display = 'none';
    }
}

// Inicializar cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    new SearchManagerInicio();
});