# Alfa Clínica Veterinaria — Sistema de gestión de citas

Proyecto final del curso **Programación Orientada a Objetos** (Corporación Universitaria Iberoamericana).
Reingeniería del sitio web de [Alfa Clínica Veterinaria](https://www.alfaclinicaveterinaria.com) (Cali):
las citas, órdenes de atención e historias clínicas pasan de WhatsApp y registros sueltos a un solo sistema.

Construido con **JavaScript puro (ES2022)**: clases, herencia (`extends`), campos privados (`#`),
clases y métodos abstractos, polimorfismo, composición y agregación. Sin frameworks ni dependencias.

## Ejecutar en local

Los módulos ES necesitan un servidor (no funcionan abriendo `index.html` con doble clic):

```bash
npx serve .            # o la extensión Live Server de VS Code
```

## Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Cliente | cliente@alfavet.co | cliente123 |
| Recepcionista | recepcion@alfavet.co | recepcion123 |
| Veterinario | veterinario@alfavet.co | vet12345 |
| Administrador | admin@alfavet.co | admin123 |

Los datos se guardan en el `localStorage` del navegador. El enlace «Restablecer datos de demostración»
del pie de página los devuelve al estado inicial.

## Estructura

```
index.html            Página única (SPA)
css/estilos.css       Estilos
js/modelo/            Clases del diagrama de clases (Usuario, Cliente, Servicio, Cita, OrdenAtencion…)
js/datos/             Clinica (registro central), RepositorioLocal (persistencia), datos de demostración
js/vistas/            Interfaces: Vista (abstracta) → VistaPanel → paneles por rol
js/App.js             Controlador: sesión y navegación
docs/interfaces/      Interfaces de alta fidelidad (imágenes)
```

## Publicar gratis en GitHub Pages

1. Crea un repositorio **público** llamado `alfa-clinica-veterinaria` y sube estos archivos.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)` y pulsa **Save**.
4. En uno o dos minutos el sitio queda en `https://juangoicochea.github.io/alfa-clinica-veterinaria/`.
