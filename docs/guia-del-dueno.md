# Guía del dueño · Mise

Mise es el punto de venta de **Reina de Espadas**. Funciona en la PC con Windows y en la tablet Android, imprime en la impresora **POS58C3** y sigue vendiendo aunque se vaya el internet.

Esta guía usa los mismos nombres de botones y avisos que ves en la pantalla. Lo que está entre «comillas» es el texto exacto de la app.

> Los pasos marcados **(por verificar en el equipo real)** se confirmarán con la PC, la tablet y la impresora del negocio. Si algo no coincide, avísale a Hamed.

## Contenido

1. [Antes de empezar](#1-antes-de-empezar)
2. [Instalar Mise](#2-instalar-mise)
3. [Primer inicio de sesión y passkey](#3-primer-inicio-de-sesión-y-passkey)
4. [Entrar cada día](#4-entrar-cada-día)
5. [Nombre y letra de cada dispositivo](#5-nombre-y-letra-de-cada-dispositivo)
6. [Conectar la impresora](#6-conectar-la-impresora)
7. [Vender](#7-vender)
8. [Cobrar](#8-cobrar)
9. [Pedidos: reimprimir y anular](#9-pedidos-reimprimir-y-anular)
10. [Gastos](#10-gastos)
11. [Catálogo y «Sugerir costos»](#11-catálogo-y-sugerir-costos)
12. [Leer el tablero](#12-leer-el-tablero)
13. [Estados de sincronización](#13-estados-de-sincronización)
14. [Exportar CSV (tu respaldo)](#14-exportar-csv-tu-respaldo)
15. [Cuando algo falla](#15-cuando-algo-falla)
16. [Si pierdes un dispositivo](#16-si-pierdes-un-dispositivo)

## 1. Antes de empezar

Ten a la mano:

- **La dirección de Mise** (empieza con `https://`). Te la da Hamed.
- **Tu correo y tu contraseña de recuperación.** Hamed crea la cuenta una sola vez. No hay registro en la app. Guarda la contraseña en un lugar seguro: es tu llave de repuesto.
- **La PC con Windows** con un PIN, huella o rostro de Windows Hello (Configuración → Cuentas → Opciones de inicio de sesión).
- **La tablet Android** con bloqueo de pantalla (PIN, huella o rostro) y Google Chrome.
- **La impresora POS58C3** con su cargador, su cable USB y, para la tablet, un adaptador **USB OTG**.

Necesitas internet para entrar por primera vez y para descargar el catálogo. Después puedes vender sin conexión.

## 2. Instalar Mise

### En la PC (Windows)

En la PC, Mise se abre con un **acceso directo de impresión directa**. Ese acceso directo es la app: abre Mise en su propia ventana y deja imprimir sin el diálogo de impresión. No instales Mise desde el menú de Chrome en la PC, porque esa ventana sí mostraría el diálogo.

1. Instala Google Chrome si no lo tienes.
2. Haz clic derecho en el escritorio → **Nuevo** → **Acceso directo**.
3. Pega este texto, cambiando `DIRECCION-DE-MISE` por la dirección que te dio Hamed:

   ```
   chrome.exe --user-data-dir="C:\Mise\chrome" --kiosk-printing --app=https://DIRECCION-DE-MISE/
   ```

   Si Windows dice que no encuentra `chrome.exe`, cambia `chrome.exe` por `"C:\Program Files\Google\Chrome\Application\chrome.exe"` (con las comillas). **(Por verificar en el equipo real.)**
4. Toca **Siguiente**, nómbralo `Mise` y toca **Finalizar**.
5. Abre Mise siempre con ese acceso directo.

Este mismo texto aparece en Mise, en **Ajustes → Impresora**, con el botón «Copiar». Ahí ya trae la dirección correcta.

### En la tablet (Android)

1. Abre **Chrome** y entra a la dirección de Mise.
2. Toca el menú **⋮** → **Instalar app** (en algunas tablets dice **Agregar a la pantalla principal**).
3. Abre Mise desde el ícono nuevo de la pantalla de inicio.

## 3. Primer inicio de sesión y passkey

Haz esto una vez en la PC y una vez en la tablet.

![Pantalla Entrar](guia/01-entrar.png)

1. Abre Mise y toca «Usar contraseña».
2. Escribe tu «Correo» y tu «Contraseña» y toca «Entrar».
3. Aparece «Registra este dispositivo». En «Nombre del dispositivo» escribe un nombre que reconozcas, por ejemplo `PC` o `Tableta`, y toca «Registrar como nuevo dispositivo». Mira la [sección 5](#5-nombre-y-letra-de-cada-dispositivo).
4. Aparece «Registra una passkey en este dispositivo». Toca «Registrar» y confirma con tu huella, tu rostro o el PIN del dispositivo.

![Registrar una passkey](guia/02-registrar-passkey.png)

Una **passkey** es una llave guardada en el propio dispositivo. Con ella entras con la huella, el rostro o el PIN, sin escribir la contraseña. Cada dispositivo necesita su propia passkey: registra una en la PC y otra en la tablet.

Si tocas «Ahora no», Mise te lo vuelve a ofrecer la siguiente vez que entres con contraseña. También puedes agregarla cuando quieras en **Ajustes → Seguridad → «Agregar passkey en este dispositivo»**.

## 4. Entrar cada día

Toca «Entrar con passkey» y confirma con tu huella, rostro o PIN.

**Usa la contraseña («Usar contraseña») solo cuando:**

- el dispositivo es nuevo o todavía no tiene passkey («Este dispositivo no tiene passkey. Entra con tu contraseña y registra una en Ajustes.»);
- la passkey falla («No se pudo verificar tu passkey»);
- Hamed te avisa que cambió la dirección de Mise (las passkeys viejas dejan de servir).

Después de entrar con contraseña, registra una passkey otra vez.

Ten en cuenta:

- Para entrar necesitas internet («Sin conexión. Mise necesita internet para entrar.»).
- Con contraseña solo hay 5 intentos cada 15 minutos. Si ves «Demasiados intentos, espera unos minutos», espera y vuelve a intentar.
- La sesión dura 30 días y se renueva sola mientras uses Mise.
- Para cambiar la contraseña: **Ajustes → Seguridad → «Cambiar contraseña»**. Al cambiarla se cierran las sesiones de los otros dispositivos.

## 5. Nombre y letra de cada dispositivo

Cada dispositivo recibe una **letra** propia al registrarse: el primero es A, el segundo B. La letra va al inicio de cada folio, por ejemplo **A-042**. Así nunca se repite un folio entre la PC y la tablet. La letra y el nombre se ven al pie de la navegación («Dispositivo A · PC»).

- Para cambiar el nombre: **Ajustes → Dispositivos → «Renombrar»** y «Guardar nombre». La letra no cambia.
- Si dejas de usar un dispositivo: **Ajustes → Dispositivos → «Desactivar»**. Ese dispositivo ya no sincroniza; lo que tenga en cola se queda guardado en él.
- Si se borraron los datos del navegador o reinstalaste Mise en el **mismo** dispositivo, al entrar otra vez aparece «Registra este dispositivo» con la opción «Usar como dispositivo A · PC» (con su letra y su nombre). Tócala para **retomar su letra**: los folios siguen después del último que tiene el servidor, por ejemplo A-043 si el último fue A-042. Hazlo solo si ningún otro dispositivo está vendiendo con esa letra; si los dos venden con la misma letra, se repiten folios. Si es un dispositivo nuevo, toca «Registrar como nuevo dispositivo» y recibe una letra propia.

## 6. Conectar la impresora

Cada dispositivo guarda su propia impresora. La configuras en **Ajustes → Impresora**.

### En la PC (Windows)

![Ajustes, Impresora en la PC](guia/03-impresora-pc.png)

**(Por actualizar:** la captura todavía muestra la versión anterior de Ajustes → Impresora.)

1. Conecta la POS58C3 por USB e instala el **controlador del fabricante**. **(Por verificar en el equipo real:** el nombre exacto del instalador.)
2. Abre **Ajustes → Impresora** y copia los dos accesos directos con el botón «Copiar»: el de **impresión directa** y el de **«Elegir impresora»**. Si ya creaste el de impresión directa en la sección 2, solo falta el de «Elegir impresora»: créalo igual y nómbralo `Mise - Elegir impresora`.
3. Para elegir o cambiar la impresora, cierra Mise y ábrelo con el acceso directo **«Elegir impresora»**. Ese abre el diálogo de impresión. En esa ventana es normal que Mise avise «Se abrió el diálogo de impresión» (el chip dice «Con diálogo»): es un aviso esperado, no un error.
   1. Toca **«Imprimir prueba»**.
   2. En el diálogo elige tu impresora, márgenes **Ninguno**, escala **100**, y apaga **Encabezados y pies de página**. Imprime.
   3. Cierra esa ventana y vuelve a abrir Mise con el acceso directo de impresión directa.
4. En el acceso directo de impresión directa, toca «Imprimir prueba». Debe imprimir sin diálogo y el chip debe decir «Impresora lista». Ya no hace falta que la POS58 sea la predeterminada de Windows: Mise usa la que elegiste en el paso 3. **(Por verificar en el equipo real:** que la impresión directa salga por la impresora elegida y no por la predeterminada de Windows.)

En «Cómo imprime» debe decir «Impresión directa del navegador (Windows)». Cámbialo solo si la prueba no imprime.

### En la tablet (Android)

![Ajustes, Impresora en la tablet](guia/04-impresora-tablet.png)

1. Conecta la impresora a la tablet con el adaptador **USB OTG**. La impresora usa su propio cargador.
2. Abre Mise (desde el ícono o desde Chrome) y ve a **Ajustes → Impresora**.
3. Toca «Conectar impresora» y elige la POS58 en la lista que abre Chrome. Solo se hace una vez.
4. Toca «Imprimir prueba».

En «Cómo imprime» debe decir «USB directo · WebUSB (Android)». Si desconectas el cable, Mise vuelve a enlazar la impresora sola o te pide «Reconectar». Para usar otra impresora, conéctala y toca «Cambiar impresora» (aparece en lugar de «Conectar impresora» cuando ya hay una vinculada): Mise olvida la anterior.

### Qué imprime cada venta

- **Mostrador:** primero la comanda (ticket de cocina) y después el ticket de cliente. Puedes apagar el ticket de cliente en **Ajustes → Negocio y tickets → «Imprimir ticket de cliente en Mostrador»**.
- **DiDi Food:** solo la comanda.
- En **Ajustes → Negocio y tickets** cambias el nombre, el lema, el encabezado y el pie del ticket. Pulsa «Guardar cambios»; salen en el siguiente ticket.

## 7. Vender

![Vender](guia/05-vender.png)

1. Toca «Nueva venta» en Inicio, o **Vender** en la navegación.
2. Arriba elige el canal: **Mostrador** o **DiDi Food**.
3. Toca los productos. Para una **Banderilla**, elige el sabor y luego el relleno: al tocar el relleno se agrega al carrito.
4. En el carrito cambias cantidades con − y +, quitas un producto con el bote de basura o agregas una «Nota para cocina».
5. Toca «Cobrar $…» (Mostrador) o «Registrar $…» (DiDi Food).

Mientras los precios de DiDi Food no estén capturados, en DiDi Food verás el aviso «Precios de ejemplo». Son los mismos que en Mostrador hasta que los captures en Catálogo.

## 8. Cobrar

Cada venta se guarda primero en el dispositivo, con o sin internet, y luego se envía sola al servidor.

### Mostrador

![Cobrar pedido en Mostrador](guia/06-cobrar-mostrador.png)

1. En «Método de pago» elige «Efectivo» o «Terminal propia» (tu terminal de tarjeta).
2. Con efectivo, escribe lo «Recibido» o toca un monto rápido («Exacto», «$100»…). Mise muestra el «Cambio».
3. Si quieres, escribe el «Nombre del cliente» (para llamar el pedido) y una «Nota para cocina».
4. Toca «Cobrar e imprimir».
5. Aparece «Venta registrada» con el folio. Toca «Nuevo pedido» para seguir.

### DiDi Food (registro manual)

![Registrar pedido DiDi](guia/07-cobrar-didi.png)

Mise **no se conecta con DiDi Food**. Aquí solo anotas el pedido para tu control: DiDi no se entera.

1. El método de pago ya queda en «DiDi Food». No hay efectivo ni cambio.
2. Si quieres, escribe el «Folio DiDi» del pedido.
3. Toca «Registrar venta DiDi e imprimir». Solo se imprime la comanda.

## 9. Pedidos: reimprimir y anular

En **Pedidos** ves los pedidos del día con su folio, hora, canal, pago, total y estado. Toca un pedido para ver el detalle.

![Detalle de un pedido](guia/08-pedido-detalle.png)

- **Reimprimir:** «Reimprimir ticket» o «Reimprimir comanda». El papel dice «REIMPRESIÓN» y no se crea otro pedido. En un pedido DiDi solo existe «Reimprimir comanda».
- **Anular:** toca «Anular pedido», elige o escribe el «Motivo» (por ejemplo «El cliente canceló») y confirma con «Anular pedido». El pedido queda en el historial como «Anulado» y deja de contar en ventas y en el tablero. **No se puede deshacer.** Sin conexión, la anulación se guarda y se envía después.
- Un pedido anulado ya no se reimprime.
- «Precio distinto» quiere decir que se cobró con un precio anterior porque el dispositivo aún no tenía el catálogo nuevo. El pedido se queda como se cobró.
- «Hora adelantada» quiere decir que el reloj del dispositivo estaba adelantado. Revisa la fecha y la hora del dispositivo.

Sin conexión, Pedidos muestra solo los pedidos de este dispositivo («Mostrando pedidos de este dispositivo»).

## 10. Gastos

![Registrar gasto](guia/09-registrar-gasto.png)

1. En **Gastos** toca «Registrar gasto».
2. Escribe el «Monto», revisa la «Fecha» (hoy por defecto) y elige la «Categoría»: Insumos, Empaques y desechables, Gas y servicios u Otros.
3. Escribe la «Descripción» (qué compraste) y, si quieres, el «Proveedor».
4. Toca «Guardar gasto».

Registrar funciona sin conexión. **Editar** y **Eliminar** (menú de cada fila) necesitan conexión. Registra bien los **Insumos** y los **Empaques**: con ellos Mise calcula «Insumos por consumir (estimado)» y puede sugerir costos.

## 11. Catálogo y «Sugerir costos»

El Catálogo **solo se cambia con conexión**. Cada dispositivo toma los cambios en su siguiente actualización. Vender sigue funcionando con el último catálogo que tenga el dispositivo.

- Toca un producto para editarlo. En las pestañas «Mostrador», «DiDi Food» y «Costo estimado» capturas los precios y costos, y luego tocas «Guardar cambios». Cambiar un precio nunca cambia los pedidos pasados.
- «Precio DiDi pendiente» marca los productos que aún tienen precios de ejemplo en DiDi Food. Cuando tengas la lista real de DiDi, captúrala en la pestaña «DiDi Food». Solo quedan confirmados los precios que escribas; los demás siguen como ejemplo. Si un precio real de DiDi es igual al de Mostrador, escríbelo de nuevo para confirmarlo.
- «Costo pendiente» marca los productos sin costo. Sin costo, el margen no los toma en cuenta.
- El interruptor «Activo» quita o pone un producto en Vender.
- Si ves «Este producto cambió en otro dispositivo», Mise ya cargó la versión más reciente: revisa y guarda otra vez.

**«Sugerir costos»** calcula un costo para cada variante con tus gastos de insumos y tus ventas de Mostrador. Necesita al menos **50 pedidos en 7 días con ventas** y gastos de insumos registrados; antes de eso verás «Aún no hay suficientes ventas» con tu avance. Cuando esté listo, marca las filas que quieras y toca «Aceptar seleccionados (N)». Los costos que capturaste a mano llegan sin marcar, con la etiqueta «Manual».

## 12. Leer el tablero

![Tablero](guia/10-tablero.png)

Arriba eliges el periodo: «Día», «Semana» o «Mes». Las flechas cambian de periodo e «Ir a una fecha» salta a cualquier día. Las semanas empiezan en lunes. Una venta después de medianoche cuenta para el día nuevo.

- **Ventas:** lo cobrado, sin pedidos anulados.
- **Gastos:** lo registrado en Gastos, sin los eliminados.
- **Costo estimado** y **Margen estimado:** solo cuentan las ventas de productos con costo registrado. El aviso de arriba dice qué porcentaje de las ventas tiene costo («Margen estimado sobre el …% de las ventas con costo registrado»). Si ves «Sin costos», captura costos en Catálogo.
- **Flujo del periodo:** ventas menos gastos.
- **Pedidos** y **Ticket promedio** (ventas entre pedidos).
- Junto a cada número, el cambio contra el periodo anterior.
- «Ventas y gastos» (la gráfica), «Cómo se vendió» (por canal y por método de pago), «Productos más vendidos» e «Insumos por consumir (estimado)».

Sin conexión, el tablero muestra los últimos datos guardados en el dispositivo y lo avisa: «Sin conexión: mostrando datos del …».

## 13. Estados de sincronización

Arriba a la derecha hay dos chips: uno de sincronización y otro de impresora. Toca el chip para ver más detalle.

![Sin conexión, con una venta en cola](guia/11-sin-conexion.png)

| El chip dice | Qué significa | Qué hacer |
| --- | --- | --- |
| «Sincronizado» | Todo lo registrado en este dispositivo ya está en el servidor. | Nada. |
| «1 pendiente» / «3 pendientes» | Hay ventas, anulaciones o gastos esperando a enviarse. Se envían solos. | Sigue cobrando. |
| «Sin conexión» | No hay internet. No hay nada en cola. | Sigue cobrando. |
| «Sin conexión · 3 ventas en cola» | No hay internet y hay registros guardados en el dispositivo. | Sigue cobrando. Se envían al volver la conexión. |
| «Requiere atención» | El servidor no aceptó algunos registros. Siguen guardados en el dispositivo. | Toca el chip para ver cuáles y por qué, y avísale a Hamed. |
| «Este dispositivo fue desactivado» | Alguien desactivó este dispositivo en Ajustes. Sus ventas en cola se conservan, pero ya no se envían. | Avísale a Hamed antes de borrar nada. |

En Inicio, los folios que aún no se envían llevan la etiqueta «En cola». En Pedidos, el estado de cada pedido es «Sincronizado», «Pendiente» o «Anulado».

El chip de impresora dice «Impresora lista», «Sin impresora», «Reconectar impresora» o «Impresión con diálogo». Mira la [sección 15](#15-cuando-algo-falla).

> **Importante:** mientras haya registros en cola, **no borres los datos del navegador ni desinstales Mise** en ese dispositivo. Las ventas en cola solo existen ahí hasta que se envían.

## 14. Exportar CSV (tu respaldo)

![Menú Exportar CSV](guia/12-exportar-csv.png)

El servidor solo guarda **7 días** para recuperar datos en caso de un error. Tu respaldo de largo plazo son los archivos CSV. Necesitas conexión.

1. En **Pedidos**, **Gastos** o **Tablero**, toca «Exportar CSV».
2. Elige «Pedidos con productos» (una fila por producto) o «Gastos» (una fila por gasto) del periodo que estás viendo.
3. Para otro periodo toca «Otro rango de fechas…», elige qué exportar y el primer y último día (hasta 366 días), y toca «Descargar CSV».

Los archivos abren en Excel con acentos. **Cada lunes**, exporta la semana anterior (pedidos y gastos) y guarda los archivos fuera de la PC, por ejemplo en una memoria USB o en Google Drive. También sirven para tu contador.

## 15. Cuando algo falla

Mise **nunca pierde una venta por un problema de impresión**: la venta se guarda primero y el ticket después.

| Lo que ves | Qué hacer |
| --- | --- |
| «No se pudo imprimir» con el botón «Reintentar» | La venta ya quedó guardada. Revisa papel, cable y que la impresora esté encendida, y toca «Reintentar». Si no, reimprime desde Pedidos. |
| En la PC no sale el ticket y no aparece ningún aviso | En la PC, Mise no puede saber si el ticket salió. Revisa la impresora y reimprime desde Pedidos. |
| Se abre el diálogo de impresión en la PC o el chip dice «Impresión con diálogo» | Mise no se abrió con el acceso directo de impresión directa (no el de «Elegir impresora»). Cierra todas las ventanas de Mise y ábrelo con el acceso directo de impresión directa. |
| «Reconectar impresora» (tablet) | Revisa el cable OTG y toca «Reconectar» en Ajustes → Impresora. |
| «Inicia sesión para sincronizar» | Tu sesión venció. Puedes seguir vendiendo. Toca «Entrar» cuando tengas internet; las ventas se envían al volver a entrar. |
| «Hay una nueva versión» con el botón «Actualizar» | Hay una versión nueva de Mise. Toca «Actualizar» cuando no estés cobrando. Mise nunca se recarga solo. |
| El chip se queda en «… pendientes» un rato largo, o no puedes entrar aunque haya internet | Mise usa el plan gratuito de Cloudflare, que tiene un límite diario. Si se llega al límite, sigue vendiendo: las ventas se quedan en el dispositivo y se envían solas cuando el límite se reinicia, **a las 18:00, hora de la Ciudad de México**. Si sigue igual después, avísale a Hamed. |
| «Requiere atención» | Toca el chip, anota el folio y el motivo, y avísale a Hamed. No borres los datos del navegador. |
| «Aún no hay catálogo en este dispositivo» | Conéctate a internet una vez para descargarlo. |
| «No se guardó la venta» | Intenta de nuevo. Si sigue fallando, recarga la página. |

## 16. Si pierdes un dispositivo

Desde el otro dispositivo, con conexión:

1. **Ajustes → Seguridad:** toca «Revocar» en la passkey del dispositivo perdido.
2. En la misma pestaña, toca «Cerrar todas las sesiones». Tendrás que volver a entrar en los demás dispositivos; las ventas en cola no se pierden.
3. **Ajustes → Dispositivos:** toca «Desactivar» en el dispositivo perdido.
4. Si crees que alguien conoce tu contraseña, cámbiala en **Ajustes → Seguridad → «Cambiar contraseña»**.

Para un dispositivo nuevo, sigue las secciones [2](#2-instalar-mise), [3](#3-primer-inicio-de-sesión-y-passkey) y [6](#6-conectar-la-impresora).
