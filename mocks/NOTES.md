> **BLOQUEADO 2026-11-20 por Hamed. Esta carpeta es la fuente de verdad (SoT).**

# Mise · mocks v1 (2026-11-20)

Carpeta: `/workspace/mocks/mise/`.  
App de trabajo (shadcn real, no HTML suelto): `/workspace/mise-mock-app/`.  
Light mode. PC 1366×768 y tablet Android 1280×800. Copy en es-MX.

## Decisiones de Hamed 2026-11-20

- **Después de entrar se llega a Inicio `/`**, con el resumen del día y el botón Nueva venta. El spec decía `/vender`.
- **La ruta de login es `/login`**, no `/entrar`. El título y los botones siguen diciendo «Entrar» / «Entrar con passkey». El spec §1.4 usa `/entrar`; Hamed eligió `/login`.
- **En Vender, al elegir DiDi Food aparece un aviso** de que los precios son de ejemplo hasta que se confirme la lista en Catálogo. No se pone una insignia en cada precio.
- **Se deja el borde de input del preset**, aunque el contraste sea 1.26:1 (hace falta 3:1 para UI). Aceptado por Hamed el 2026-11-20. No se tocó el token.
- **Passkey es la entrada principal**; correo y contraseña son el fallback «Usar contraseña».
- **El cobro de DiDi Food es un registro manual**, porque no hay conexión con la API de DiDi. Lo pidió Hamed el 2026-11-20: método fijo DiDi Food, sin efectivo ni cambio, aviso de registro manual, folio DiDi opcional, y el botón «Registrar venta DiDi e imprimir».

## Cómo se obtuvieron los tokens

No se reconstruyó el preset a mano.

1. `npx shadcn@latest preset decode b6Cf5S2iOm --json` devolvió: style `maia`, base Mauve, tema pink, `iconLibrary: hugeicons`, `font: inter`, `fontHeading: manrope`, `radius: default`, `chartColor: rose`. URL: https://ui.shadcn.com/create?preset=b6Cf5S2iOm
2. Se inicializó la app con  
   `npx shadcn@latest init --name mise-mock-app --preset b6Cf5S2iOm --template vite --base base --no-monorepo`  
   en `/workspace/mise-mock-app`.
3. Los tokens quedaron en `src/index.css` tal cual los escribió el CLI, sin editarlos:
   - `--primary: oklch(0.525 0.223 3.958)`
   - `--radius: 0.625rem`
   - Inter Variable (cuerpo) y Manrope Variable (títulos, `font-heading`)
   - primitivas `@base-ui/react`, iconos Hugeicons

Los componentes se agregaron con `npx shadcn@latest add`. Las pantallas solo componen esos componentes; no hay primitivas propias.

**Nada se aproximó en color, radio, tipografía ni iconos.** La única excepción de comportamiento es el caparazón de tablet: a 1280 px el `Sidebar` de shadcn seguiría en modo escritorio (el corte es 768 px), así que las capturas de tablet fuerzan el sheet con `?shell=tablet` / `data-shell="tablet"`.

## Pantallas

| Archivo | Qué muestra |
| --- | --- |
| `shots/login-pc.png`, `login-tablet.png` | `/login` — passkey primero (toma principal) |
| `shots/login-password-pc.png`, `login-password-tablet.png` | `/login?password=1` — fallback de correo y contraseña |
| `shots/inicio-pc.png`, `inicio-tablet.png` | `/` — hoy de un vistazo y Nueva venta |
| `shots/inicio-offline-pc.png`, `inicio-offline-tablet.png` | `/` en sin conexión, con 3 ventas en cola |
| `shots/tablero-pc.png`, `tablero-tablet.png` | `/tablero` — Semana del 16 al 22 de noviembre |
| `shots/vender-pc.png`, `vender-tablet.png` | `/vender?picker=1` — selector de sabor × relleno abierto (dialog en PC, drawer en tablet) |
| `shots/vender-grid-pc.png`, `vender-grid-tablet.png` | `/vender` — catálogo en la pestaña Todas, carrito visible, canal Mostrador |
| `shots/vender-didi-pc.png`, `vender-didi-tablet.png` | `/vender?didi=1` — canal DiDi Food, aviso de precios de ejemplo y la misma parrilla |
| `shots/cobro-pc.png`, `cobro-tablet.png` | `/vender?cobro=1` — cobro de Mostrador: $85, recibido $100, cambio $15 |
| `shots/cobro-didi-pc.png`, `cobro-didi-tablet.png` | `/vender?didi=1&cobro=1` — registro manual de un pedido DiDi |

`OVERVIEW.png` junta las 20 tomas.

## Movidas de diseño

### Entrar (`/login`)
La acción principal es **Entrar con passkey**, botón grande con `FingerPrintIcon` y la pista «Usa tu huella o el PIN de este dispositivo». **Usar contraseña** es un botón `link` que revela el formulario de correo y contraseña. En el fallback, Entrar es el único botón sólido y «Entrar con passkey» vuelve al inicio. Sigue siendo un solo dueño, sin registro. El nombre del dueño en el resto de la app es «… Ejemplo»; el correo del mock es `correo@ejemplo.com`.

### Inicio (`/`)
Saludo, un solo CTA sólido «Nueva venta», KPIs de hoy (ventas, pedidos, ticket promedio), últimos folios (A-042…), estado de sync e impresora, y atajos a Tablero y Gastos. Después de entrar, esta es la pantalla de llegada. En sin conexión el chip dice «Sin conexión · 3 ventas en cola», aparece un `alert`, los folios A-043 a A-045 llevan insignia «En cola» y los totales de hoy incluyen esas ventas locales. La impresora sigue «lista».

### Tablero
Periodo Semana (Día / Mes están a la vista, no hay tomas extra). KPIs: Ventas, Gastos, Costo estimado, Margen estimado, Flujo, Pedidos, Ticket promedio, cada uno con el cambio vs la semana anterior. El `alert` dice «Margen estimado sobre el 72% de las ventas con costo registrado» y aclara que el margen usa $6,300.00 de $8,750.00, con 8 productos sin costo. La gráfica es ventas vs gastos por día (sábado y domingo aún vacíos: hoy es viernes 20 de noviembre de 2026). «Cómo se vendió» junta canal y método de pago. En 768 px de alto, productos más vendidos e insumos quedan debajo del pliegue; en tablet 800 px se alcanza a ver el arranque de esas tablas. Los números son de ejemplo, plausibles para un puesto chico.

### Vender
Interruptor Mostrador / DiDi Food. Pestañas Todas / Banderillas / Papas / Bebidas. La pestaña Todas muestra la parrilla completa (banderilla, dos papas y seis bebidas) para que el catálogo se lea bien; la banderilla sigue siendo un solo producto «Desde $15.00». El sabor × relleno se elige en dialog (PC) o drawer (tablet); en esa toma, Coreana está seleccionado y cada relleno muestra su precio (30 / 37 / 40 / 47 / 55). El carrito trae Sencilla · Queso $40 y Papas a la francesa $45 (total $85).

Con DiDi Food aparece un `alert`: «Los precios de DiDi Food son de ejemplo hasta que confirmes la lista en Catálogo. Por ahora se muestran los mismos que en Mostrador.» El carrito pasa a decir «DiDi Food» y el CTA cambia a «Registrar $85.00».

### Cobro
En Mostrador, dialog con Efectivo (activo) y Terminal propia, recibido $100.00, cambio $15.00, nombre del cliente y nota para cocina opcionales, y «Cobrar e imprimir».

En DiDi Food no hay efectivo ni cambio. El método queda fijo en DiDi Food. Un `alert` a lo ancho dice «Registro manual» y «Sin conexión con DiDi Food. Captura el pedido aquí para tu control; DiDi no se actualiza.» Hay un campo opcional «Folio DiDi». El texto aclara que solo se imprime el ticket de cocina. El CTA es «Registrar venta DiDi e imprimir».

## Contraste

39 de 40 pares pasan AA (texto 4.5:1, UI 3:1). El único fallo es el borde de los inputs del preset: `--border` / `--input` `oklch(0.922 0.005 325.62)` queda en **1.26:1** sobre blanco (hace falta 3:1). Hamed aceptó dejar el token del preset el 2026-11-20.

El magenta primario con el texto `primary-foreground` sí pasa (5.41:1). El muted del preset también (5.10:1 sobre blanco; 4.88:1 sobre el fondo del sidebar).

## Otras decisiones de estas mocks

- La toma `vender-pc` deja el selector de variantes abierto, para ver el sabor × relleno. El catálogo sin overlay está en `vender-grid-*`.
- Cobro es un dialog sobre `/vender`, no una ruta nueva.
- Solo light. El preset trae `.dark` gratis, pero no se sumaron pantallas oscuras a la revisión.
- Tablet usa el `Sheet` del sidebar, no una barra persistente.
- Un solo botón sólido magenta por vista.
- Metas táctiles de 44 px (`min-h-11`) en CTA, chips de canal, steppers y tiles.
- `/entrar` sigue resolviendo a la pantalla de login en la app de trabajo, por si alguien la escribe, pero las tomas y los enlaces usan `/login`.

## Desviaciones respecto al SPEC.md

- El spec describe Better Auth con correo y contraseña como método de entrada. El mock pone passkey al frente, con contraseña como plan B.
- Se agrega la ruta Inicio `/`. El spec dice que el destino tras el login es `/vender`; Hamed eligió Inicio.
- La ruta de login en el spec es `/entrar`; Hamed eligió `/login`.
- Pedidos, Gastos, Catálogo y Ajustes aparecen en la navegación, pero no se mockearon (fuera de las 5 pantallas pedidas).
- El cobro de DiDi queda como registro manual, sin integración con la API, como pidió Hamed. El spec ya decía que DiDi Food es el único método de ese canal y que el folio de DiDi es opcional.

## Cómo regenerar las tomas

Con Vite de `/workspace/mise-mock-app` en `:5173`:

```bash
python3 /workspace/mocks/mise/capture.py
python3 /workspace/mocks/mise/contrast.py
python3 /workspace/mocks/mise/make_overviews.py
```

---

# Mocks v2 (2026-12-04)

## Decisiones de Hamed 2026-12-04

- **Hamed pidió construir los mocks bloqueados y continuar** (dispensa de Critiquito para #12 pantalla de impresora, #13, #14, #15, #18, #19, #20). Estas tomas sustituyen los mocks que faltaban de Critiquito y son la fuente de verdad para esas pantallas.

## Cómo se hicieron

Misma app (`mocks/app`), mismo preset `b6Cf5S2iOm`, mismos tokens sin editar. Se agregaron con `npx shadcn@latest add` los componentes `accordion`, `checkbox`, `pagination`, `progress`, `select` y `switch` (Base UI + Hugeicons, sin Radix ni Lucide). Las pantallas solo componen componentes de shadcn.

- «Hoy» sigue siendo el viernes 20 de noviembre de 2026, como en v1, para que folios y totales cuadren con Inicio y Tablero (A-042, 18 pedidos, $2,480.00; gastos de la semana $2,720.00; insumos por consumir $1,640.00).
- El texto es-MX vive en `app/src/copy/{orders,expenses,catalog,settings,exports}.ts`, con las llaves que conviene llevar a `features/<x>/constants/copy.ts`.
- Datos de ejemplo en `app/src/lib/data-v2.ts`, con las formas de la API real (`OrderSummary`, `OrderDetail`, `Expense`, `CostSuggestionsResponse`, `BusinessProfile`).
- Las tomas v2 salen de `mocks/capture.mjs` (Playwright de Node). `capture.py` sigue siendo solo para las 20 tomas v1 y ahora usa `mocks/app` en vez de una ruta absoluta.
- `OVERVIEW.png` no cambia. Las 40 tomas nuevas están en `OVERVIEW-v2.png` (`python3 mocks/make_overviews.py v2`).

```bash
cd mocks/app && npm ci && npx vite --host 127.0.0.1 --port 5173 &
PLAYWRIGHT=<ruta a playwright/index.mjs> CHROMIUM=<ruta a chromium> node mocks/capture.mjs [prefijo]
python3 mocks/make_overviews.py v2
```

## Tomas nuevas

| Archivo (`-pc` / `-tablet`) | Ruta del mock | Qué muestra | Issue |
| --- | --- | --- | --- |
| `pedidos` | `/pedidos` | Lista de hoy: folio, hora, canal, pago, total, estado; filtros y Exportar CSV | #13 |
| `pedidos-detalle` | `/pedidos?pedido=A-039` | `sheet` de detalle con aviso `price_drift`, líneas, totales, costo estimado, cliente y nota; Reimprimir ticket / comanda; Anular | #13 |
| `pedidos-anular` | `/pedidos?pedido=A-039&anular=1` | `alert-dialog` con motivo obligatorio (atajos + `textarea`) | #13 |
| `pedidos-anulado` | `/pedidos?pedido=A-037` | Detalle de un pedido anulado: hora y motivo, total tachado, sin acciones | #13 |
| `pedidos-offline` | `/pedidos?offline=1` | Sin conexión: solo pedidos de este dispositivo, A-043…A-045 «Pendiente», fecha y exportar desactivados | #13 |
| `exportar` | `/pedidos?exportar=1` | `dropdown-menu` «Exportar CSV» abierto en Pedidos | #20 |
| `exportar-rango` | `/pedidos?exportar=rango` | `dialog` «Otro rango de fechas…»: qué exportar + calendario de rango | #20 |
| `exportar-tablero` | `/tablero?exportar=1` | El mismo menú en Tablero, junto a «Ir a una fecha» | #20 |
| `gastos` | `/gastos` | Semana con lista, totales por categoría e «Insumos por consumir» | #14 |
| `gastos-nuevo` | `/gastos?nuevo=1` | «Registrar gasto»: `dialog` en PC, `drawer` en tablet | #14 |
| `gastos-conflicto` | `/gastos?editar=g-4&conflicto=1` | «Editar gasto» tras un `409`: «Este gasto cambió en otro dispositivo» | #14 |
| `catalogo` | `/catalogo` | Tabla de productos con rangos de precio, «Precio DiDi pendiente», «Costo pendiente», `switch` Activo | #15 |
| `catalogo-editar` | `/catalogo?producto=banderilla` | `sheet` de Banderilla: matriz 4 × 5 en la pestaña DiDi Food, `accordion` de opciones | #15 |
| `catalogo-conflicto` | `/catalogo?producto=banderilla&conflicto=1` | El mismo `sheet` tras un `409`, recargado en la versión 8 | #15 |
| `catalogo-sugerir` | `/catalogo?sugerir=1` | `sheet` «Sugerir costos»: explicación, tabla actual vs sugerido, `checkbox`, «Aceptar seleccionados (9)» | #18 |
| `catalogo-sugerir-insuficiente` | `/catalogo?sugerir=insuficiente` | `empty` con progreso: 28 de 50 pedidos, 4 de 7 días | #18 |
| `ajustes` | `/ajustes` | Pestaña Negocio y tickets + vista previa de 58 mm | #19 |
| `ajustes-impresora` | `/ajustes?seccion=impresora` | PC: Windows con impresión directa (kiosk). Tablet: Android con WebUSB sin vincular | #12, #19 |
| `ajustes-dispositivos` | `/ajustes?seccion=dispositivos` | Este dispositivo (nombre, código, última sincronización) y lista con Renombrar / Desactivar | #19 |
| `ajustes-seguridad` | `/ajustes?seccion=seguridad` | Passkeys, contraseña de recuperación y «Cerrar todas las sesiones» | #19 |

## Movidas de diseño v2

### Común
- Encabezado igual que Inicio y Tablero: `h1` `font-heading text-2xl`, subtítulo muted, controles a la derecha; contenido `max-w-7xl p-6`.
- **Un solo botón sólido magenta por vista**: Registrar gasto, Nuevo producto, Guardar cambios, Imprimir prueba o Conectar impresora, Guardar nombre, Agregar passkey en este dispositivo. Pedidos no tiene; en los overlays el sólido es la acción del overlay.
- Metas táctiles de 44 px (`min-h-11`) en botones, selects, pestañas, filas con acción, celdas de la matriz y días del calendario (`--cell-size` de 44 px). `checkbox` y `switch` van dentro de un `label` de 44 px.
- **Acciones destructivas**: el variant `destructive` del preset pone texto rojo sobre rojo al 10 % (3.99:1, no pasa AA). En v2 se usa `outline` + `bg-background text-destructive` (4.76:1). Son solo clases; no se toca ningún token. Los `alert` destructivos van sobre blanco (4.76:1). Muted sobre `bg-muted` da 4.54:1.
- Overlays: detalle de pedido, editor de producto y Sugerir costos son `sheet` a la derecha en PC y tablet (mucho contenido, se lee junto a la lista). Los formularios cortos siguen la regla del selector de variantes: `dialog` en PC y `drawer` en tablet (Registrar y Editar gasto). Las confirmaciones son `alert-dialog` (anular, eliminar gasto, archivar producto, desactivar dispositivo, revocar passkey, cerrar sesiones).

### Pedidos (#13)
- Filtros: botón de fecha (`popover` + `calendar`, «Hoy · viernes 20 de noviembre» por defecto), `select` de canal, pago y estado (Todos / Vigentes / Anulados). Exportar CSV a la derecha. `pagination` debajo de la tabla solo cuando hay más de `ORDERS_PAGE_SIZE` (50); no sale en las tomas porque hoy hay 18.
- La tabla usa los campos de `OrderSummary` (no hay resumen de productos). Estado: «Sincronizado» en texto muted con icono; «Pendiente» en `badge` outline; «Anulado» en `badge` rojo con el total tachado; `price_drift` en `badge` «Precio distinto». `clock_skew` usa el mismo patrón («Hora adelantada»), con su texto en el detalle.
- El resumen de arriba dice cuántos anulados hay y que no cuentan en los totales.
- Detalle (`sheet`): aviso del flag en es-MX, líneas con el precio cobrado, total, recibido y cambio (solo efectivo), costo estimado («Sin costo registrado» si es NULL), cliente y nota. Pie: «Reimprimir ticket», «Reimprimir comanda» y «Anular pedido». Un pedido DiDi muestra «Folio DiDi» y solo «Reimprimir comanda». La reimpresión lleva «REIMPRESIÓN» en papel y un toast «Se reimprimió A-039. No se creó otro pedido.».
- Pedido anulado: sin acciones (no se reimprime un ticket anulado) y un `alert` con hora y motivo.
- Anular: atajos de motivo que llenan el `textarea`. El motivo es obligatorio, con un mínimo `VOID_REASON_MIN_LENGTH` (10 en el mock). Sin conexión se encola.
- Sin conexión: `alert` «Mostrando pedidos de este dispositivo»; fecha fija en hoy y Exportar desactivado.

### Gastos (#14)
- Mismo control de periodo que Tablero (Día / Semana / Mes y flechas). Tabla: fecha, categoría (`badge`; Insumos y Empaques en `secondary` porque cuentan como insumos), descripción con el proveedor debajo, monto y menú «…» con Editar y Eliminar (solo con conexión).
- Columna derecha: «Por categoría» con total, e «Insumos por consumir (estimado)».
- Formulario: Monto (`input-group` con $), Fecha (`popover` + `calendar`, hoy por defecto), Categoría (`select`), Descripción y Proveedor (opcional). Registrar funciona sin conexión (outbox); editar y eliminar no.

### Catálogo (#15, #18)
- Un `alert` de precios DiDi pendientes (igual que en Vender) y, además, el `badge` «Precio DiDi pendiente» por producto que pide #15. Pestañas Todas / Banderillas / Papas / Bebidas como en Vender.
- Editor (`sheet`): nombre, categoría y `switch` «Activo en Vender»; pestañas Mostrador / DiDi Food / Costo estimado con la matriz Sabor × Relleno de `input-group`; un solo «Guardar cambios» guarda las 20 celdas. `accordion` de opciones (Sabor, Relleno) con «Agregar valor». «Archivar producto» abre un `alert-dialog`. Los productos simples (Papas, Bebidas) usan el mismo `sheet` con tres campos de precio en vez de la matriz.
- Conflicto `409`: `alert` destructivo arriba del `sheet`, que ya muestra la versión nueva.
- Sugerir costos: explicación «Calculado con $X de insumos entre $Y de ventas…» y la proporción; filas en orden de catálogo; los costos manuales llegan sin marcar y con `badge` «Manual»; el CTA cuenta las filas marcadas.
- Datos insuficientes: `empty` con dos `progress` (pedidos y días con ventas) y el gasto de insumos registrado.

### Ajustes (#12, #19)
- Las pestañas van en la URL (`?seccion=negocio|impresora|dispositivos|seguridad`) para poder enlazarlas, por ejemplo desde el chip de impresora.
- Negocio y tickets: una sola tarjeta (un solo PUT con versión) con nombre, lema, encabezado, pie y `switch` «Imprimir ticket de cliente en Mostrador». A la derecha, vista previa de 58 mm con Ticket de cliente / Comanda (32 columnas; texto grande a 16).
- Impresora: estado (`badge`), `select` «Cómo imprime» con el modo detectado por plataforma, la conexión (Windows: POS58 predeterminada e «Imprimir prueba»; Android: «Conectar impresora» y la prueba desactivada hasta vincular) y los pasos de la plataforma, con el acceso directo `--kiosk-printing` y «Copiar». Sin Zadig. En la toma de tablet el chip dice «Sin impresora».
- Dispositivos: «Este dispositivo» (nombre editable, código, última sincronización) y lista `item` con Renombrar y Desactivar. Desactivar abre un `alert-dialog` que aclara que la cola se queda en ese dispositivo.
- Seguridad: tabla de passkeys (nombre, tipo, fecha) con Renombrar (`dialog` + `input`) y Revocar (`alert-dialog`; si es la última, aviso extra «Es tu última passkey. Solo podrás entrar con tu contraseña.»). Contraseña de recuperación con actual, nueva y repetir (mínimo 12), y «Cerrar todas las sesiones».

### Exportar CSV (#20)
- `dropdown-menu` en Pedidos, Gastos y Tablero: el periodo en pantalla, «Pedidos con productos», «Gastos» y «Otro rango de fechas…». El rango abre un `dialog` con qué exportar y un `calendar` de rango (hasta 366 días). Sin conexión el botón está desactivado.

## Pendientes y dudas v2

- El borde de `checkbox`, `input` y `switch` apagado usa el token del preset (1.26:1), ya aceptado por Hamed; en Sugerir costos los `checkbox` sin marcar se ven poco.
- `VOID_REASON_MIN_LENGTH` no existe aún en `packages/contracts`; hoy el evento solo limita el motivo a 280 caracteres.
- Los folios de v1 (A-042 con 18 pedidos en el día) no cuadran con un folio diario por dispositivo; se dejaron así para no contradecir las tomas bloqueadas.
