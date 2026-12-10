# 🌍 Mundo Mimi

Juego **sandbox de mundo abierto 3D** hecho con [Astro](https://astro.build) + [Three.js](https://threejs.org).

🎮 **Jugar online:** https://mundo-mimi-coral.vercel.app
📦 **Código:** https://github.com/codemimi-lab/mundo-mimi

## La historia
Tu personaje vive una **tormenta** que destruye su hogar. Debes **empezar de nuevo**
y mudarte a una de las tres ciudades de Mundo Mimi, elegir tu nueva casa y conocer a
tus vecinos.

## Cómo jugar (Fase 1)
1. **Arma tu personaje**: escribe tu nombre y elige género, peinado (largo y rizado,
   largo y lacio, corte en V, dos coletas, cola de caballo, coleta, moño...), rostro,
   color de pelo, ropa y color. Las opciones dependen del género.
2. **Cinemática de la tormenta**: avanza la historia con `ENTER`.
3. **Elige ciudad**: `←/→` y `ENTER`.
   - Ciudad 1: la base (4 edificios + 12 casas + tu mansión).
   - Ciudad 2: igual **+ gran parque con estanque**. 🌳
   - Ciudad 3: igual **+ estatua del Gran Arquero**. 🏹
4. **Explora** la ciudad: `WASD`/flechas para moverte, `E` para interactuar
   (edificios, tu mansión, las 8 hermanas del hotel y los vecinos).

## Sistema de vida (actual)
- ⏰ **Reloj y calendario** en pantalla: hora, día de la semana y nº de día.
- 🌗 **Ciclo día/noche**: un día completo dura 15 min reales (sol, luna, luces de ventanas).
- 🛏️ **Dormir en tu cama** pasa la noche en ~20 s y amanece al día siguiente.
- 💼 **Trabajo**: lunes y viernes tienes turno en la *Dulcería La Estrella* (9:00–17:00) → ganas 🪙.
- 🍳 **Cocina**: usa los fogones de tu mansión y siéntate a **comer** en el comedor.
- 🛋️ **Siéntate** en el sofá, sillón y sillas.
- 🚿 **Báñate** en el baño de la mansión.
- 🧥 **Vestidor**: cambia de ropa (vestido, camiseta, chaqueta, **traje de baño**).
- 🩱 Para entrar a la **piscina o el jacuzzi** necesitas el traje de baño.
- 🏠 Puedes **entrar en tu mansión y en las 11 casas de vecinos** (todas con dueño).

## Mapa de la Ciudad 1
- **Hotel "La Estrella"** (2 pisos) con 8 huéspedes que son hermanas:
  Zamira, Alomino, Rodolfo, Razamia, Crosomio, Oracia, Hotaru y Hikuari.
- **Tienda de dulces** (3 pisos).
- **Farmacia de Otro Mundo** (inspirada en Parallel World Pharmacy).
- **Gimnasio** (2 pisos).
- **12 casas**; la del medio es **tu mansión de madera** con jacuzzi, piscina con
  cascada, 3 habitaciones con baño y vestidor, sala de juegos, 2 cocinas, 3 comedores,
  4 salas de estar y 4 pisos para invitados.

## Desarrollo
Requiere Node gestionado con `fnm`. En shells no interactivos:
```sh
export PATH="$HOME/.local/share/fnm:$PATH" && eval "$(fnm env --shell bash)"
```
Comandos:
```sh
npm run dev        # servidor de desarrollo (http://localhost:4321)
npm run build      # build estático a dist/
```
> Nota de hardware: este proyecto fija `@astrojs/compiler-rs` a `0.5.2` en
> `package.json` (`overrides`) para funcionar en CPUs sin AVX2 (Mac Pro 2013).

## Roadmap
- **Fase 2**: interiores de edificios + diálogos con ramificaciones.
- **Fase 3**: entrar y recorrer los 4 pisos de la mansión.
- **Fase 4**: mecánicas sandbox (dinero, trabajos, misiones, más ciudades).

## Licencia / autor
Creado por **codemimi**. Solo gráficos generados por código (sin assets externos).
