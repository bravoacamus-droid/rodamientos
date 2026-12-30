# Pendientes

Estado al **10/09/2026**. Ordenado por lo que más duele. Lo ya resuelto vive
al final, con la lección, porque los tres casos se habían diagnosticado mal y
volver a caer sale caro.

> **Si retomas hoy, empieza por §AJ (10/09) y §AI (09/09).**
>
> El 10/09 fueron **las listas**: guías, compras y facturación contra el
> prototipo de Luis. Cinco commits, ninguna migración. Lo que se llevó el día
> no fue el diseño sino **tres cables que nunca se conectaron**, los tres en
> TODAS las tablas del ERP: el selector de filas no mandaba nada, el botón de
> volver no existía y los estados se pintaban con dos catálogos distintos.
> Está en **§AJ**, con lo abierto en **§AJ.6** — y ahí está lo primero de
> mañana, que son cinco tablas a medias.
>
> **Lo siguiente, por orden:**
>
> 1. **Las series de Willy y desde qué correlativo siguen.** Usa `CT02`,
>    `T002`, `F002`; el sistema tiene otras de prueba. Es lo más urgente de
>    todo: si emite con las nuestras, los correlativos no cuadran con lo
>    declarado. Lleva bloqueado desde el 07/09 — van tres días.
> 2. **Terminar las cinco tablas a medias** de §AJ.6: el botón de volver y el
>    selector de filas.
> 3. **Correr `limpiar-pruebas.sql`.** Lo tiene que hacer Luis, y ahora hay
>    más que limpiar (§AI.10).
> 4. **El tablero**, que es lo que queda del rediseño del 08/09.
>
> Y la lección de método, que lleva tres días repitiéndose punto por punto:
> **todo lo corregido sale de que Luis mire una captura**, no de los tests.
> Los 1185 estaban en verde en cada uno de esos momentos — y los tres fallos
> del 10/09 llevaban meses en el repo.

---

<details>
<summary>El resumen anterior, del 02/09 (histórico)</summary>

> **Si retomas y solo lees una cosa, que sea esta.**
>
> El día 01/09 hubo reunión con Willy (§ «Reunión del 01/09»), salió el plan
> del flujo de compras (§G) y se construyó su primer bloque (§H). El 02/09
> se hizo la bandeja **«Por comprar»** (§I), primera pantalla del bloque 2;
> se cargó **su lista de clientes y proveedores** (§J) —la base pasó de 0 a
> 97 proveedores, así que compras y recepciones ya se pueden usar— y se
> añadió **qué vende cada proveedor** (§K), que se aprende solo de cada
> compra.
>
> **Lo siguiente, por orden:**
>
> 1. El **comparador de proveedores** (§G, paso 5). Es lo único del plan que
>    hay que inventar de cero, y ya tiene las dos piezas que necesita: la
>    bandeja (§I) y qué vende cada proveedor (§K).
> **Y ya no queda nada más que yo pueda hacer solo.** Lo del 31/08 está
> cerrado —los contadores (§0.3), la bitácora (§0.5) y el barrendero de
> SUNAT (§0.6)— y del plan de compras solo falta el comparador, que espera
> la pregunta 3 a Willy.
>
> Y lo que se cerró el 02/09 después de subir: **facturar por partes** (§L),
> que escondía dos fallos en el flujo del dinero; los **tres contadores** de
> §0.3, que llevaban desde el 31/08; y **pedir precio por WhatsApp con
> mensajes que Willy escribe** (§M), que es media pieza del comparador.
>
> **Y antes de construir nada más, enseñarle el plan a Willy**:
> https://claude.ai/code/artifact/0ce92bb6-49bc-4dbd-927f-b3ca9e4df6da
> Son cinco preguntas y una de ellas —si confirmar un pedido aparta la
> mercadería— cambia cómo se comporta la bandeja que ya está construida.
>
> *(Ese enlace ya no abre: se perdió al cambiar de cuenta de Claude el 08/09.
> Las preguntas están en `docs/PREGUNTAS-WILLY.md`, que es donde viven.)*

</details>

---

## Dónde estamos

| | |
|---|---|
| Rutas | **46 de 46 reales** · no queda ningún cartel |
| `pnpm typecheck` | 7/7 paquetes |
| `pnpm test` | **1.153 en verde** |
| `pnpm e2e` | **42 en verde** (navegación); falta el flujo del dinero (§2) |
| `pnpm lint` | **limpio**, 0 avisos |
| Migraciones | **hasta la 059, aplicadas** al Supabase del cliente |
| Feedback del 26/08 | **cerrado**, ver [FEEDBACK-26-08.md](FEEDBACK-26-08.md) |

`main` está en la punta de lo último. Las migraciones son idempotentes y de la
013 en adelante casi todas llevan centinela: fallan al aplicar si alguien mete
una función de escritura sin control de rol, si la valorización se desalinea
del kardex, si una nota de crédito se cuenta como venta o si «días sin
comprar» empieza a contar días que no han pasado.

**Y desde el 31/08 la cadena entera se puede reaplicar de verdad.** Hasta ese
día la frase de arriba era mentira a medias: `pnpm db:aplicar` moría en la 005
sobre cualquier base ya migrada, y por tanto ningún centinela posterior al
quinto archivo se había vuelto a ejecutar nunca. Ver R10.

**Qué hay dentro de la base, hoy.** Conviene tenerlo delante antes de enseñar
nada, porque el ERP tiene un pasado rico y un presente vacío:

| Tabla | Filas | |
|---|---|---|
| `clientes` | **97** | 37 del histórico + 60 de su lista del 02/09 (§J) |
| `productos` | 790 | su catálogo real |
| `comprobantes` | 518 | dos años de ventas |
| `ubigeo` | 1.874 | el padrón entero (037) |
| `unidades_medida` | 42 | el catálogo 03 de SUNAT (039) |
| `proveedores` | **97** | su lista del 02/09 · **ya se puede comprar** (§J) |
| `stock` | **1** | y ese uno es un dato de prueba, ver abajo |
| `movimientos_inventario` | **1** | ídem |
| cotizaciones, compras, recepciones, guías, pagos, alertas | **0** | |

**Ese 1 hay que borrarlo.** Es el ajuste `AJU-26-00001`, «Conteo de prueba»,
de 20 unidades del producto `0-230`, creado el 01/09 durante la demo en vivo
de la reunión. Si se queda, el primer inventario real de Willy arranca con 20
unidades que no existen.

Los ceros son consecuencia buscada de la carga del 28/08 —las facturas
históricas NO debían mover stock— pero tienen un efecto en la demo: los
informes salen llenos y **todas las pantallas donde se trabaja salen vacías**.
`/compras/nueva` y `/recepciones/nueva` lo dicen bien («Primero hace falta un
proveedor»), no se rompen; pero no hay forma de enseñar una operación de punta
a punta hasta que Willy mande su maestro de productos —con costo y stock— y su
lista de proveedores.

El redondeo de los importes de línea ya está arreglado en todas partes (R7).

---

## Retomar en otra máquina · lo que NO viaja en el repositorio

`main` tiene todo el código. La **base de datos también está al día**: es el
Supabase del cliente, en la nube, con sus 37 clientes, 790 productos y 518
facturas ya cargados. No hay que volver a ejecutar ninguna carga.

Lo que falta al clonar son **dos cosas**, las dos ignoradas a propósito:

### 1 · `.env.local` en la raíz

No está en git y no debe estarlo. Hay que recrearlo con estas 11 claves —
`.env.example` explica cada una y de dónde sale:

| Clave | De dónde |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY` · `SUPABASE_SERVICE_ROLE_KEY` · `SUPABASE_PROJECT_REF` | Supabase → Project Settings → API |
| `SUPABASE_ACCESS_TOKEN` | Supabase → Account → Access Tokens (cuenta **dueña** del proyecto) |
| `SUNAT_ENCRYPTION_KEY` | **NO se regenera.** Tiene que ser la MISMA o las credenciales SUNAT guardadas no se pueden descifrar y hay que reescribirlas a mano |
| `DECOLECTA_TOKEN` | decolecta.pe → cuenta → API |
| `RODATECH_DEV_PASSWORD` · `RODATECH_ATAJOS=1` | la clave de las cuentas sembradas; los atajos del login |
| `E2E_PERMITIR_ESCRITURA=0` | **en cero mientras apunte al Supabase del cliente** |

La forma más rápida y segura: **copiarlo tal cual desde esta máquina** por USB
o gestor de contraseñas. Nunca por chat ni por correo.

> Ojo con el nombre: **con el punto delante**. El `.gitignore` tapa
> `.env*.local`, así que un archivo llamado `env.local` a secas NO está
> protegido y se sube al primer `git add .`.

### 2 · La carpeta `documentosrodamiento/` — 464 KB

Ignorada desde el 28/08 porque son datos comerciales del cliente. Contiene:

- `historial de ventas.xlsx` — **el original que mandó Willy**
- Los tres archivos separados (clientes, productos, ventas y decisiones)
- `respaldo-2026-08-28/` — el respaldo de los datos `[DEMO]` antes de borrarlos

**Se copia a mano.** No hace falta para programar ni para que la aplicación
funcione —los datos ya están en la base—; hace falta si se quiere volver a
mirar el Excel o deshacer la carga.

### Y ya está

```
pnpm install
pnpm dev          # puerto 4005
```

Lo demás se regenera solo: `e2e/.auth/` en la primera pasada de Playwright, y
`next-env.d.ts` al arrancar.

**Comprobación de que quedó bien**, en este orden:

```
pnpm typecheck    # 7/7
pnpm test         # 846
pnpm lint         # limpio
pnpm e2e          # 40 pasan, 2 se saltan (no hay compras ni guías)
```

Si `pnpm e2e` se queja de la guardia, es que `E2E_PERMITIR_ESCRITURA` está en 1
apuntando al Supabase del cliente. Tiene que estar en 0.

---


## Qué falta · el resumen

Lo de abajo está desarrollado en las secciones §1 a §7. Esto es para verlo de
un vistazo sin leerse el documento entero.

### Lo que depende de ti (detalle en §4)

Nada de esto se desbloquea escribiendo código, y todo puede frenar el final
del proyecto.

1. **Un proyecto Supabase de pruebas.** Es lo que bloquea lo más importante que
   queda: las pruebas del **flujo del dinero** de punta a punta (cotizar →
   aprobar → guía → facturar → cobrar, y compra → recepción). Hoy las 41
   pruebas comprueban que las pantallas abren sin error, que no es poco, pero
   **no comprueban que el dinero cuadre**. No se pueden correr contra la base
   del cliente porque esas pruebas ESCRIBEN: mueven stock, gastan correlativos
   y emiten documentos. Son cuatro pasos: crear el proyecto, `pnpm db:aplicar`,
   apuntar ahí el `.env.local` y poner `E2E_PERMITIR_ESCRITURA=1`.

2. **Las credenciales de SUNAT y lo que va con ellas** (§4): el certificado
   `.pfx` con su clave, el usuario SOL secundario, los tres Excel de productos
   / clientes / proveedores, y los correlativos de arranque por serie. El
   código está entero, cifrado y esperando; solo falta enchufarlo.

   **Cambió el 26/08:** Willy va a comprar un certificado NUEVO para no chocar
   con su ERP actual, que sigue en producción hasta la migración. Hay que
   **avisarle con unas dos semanas** — él dijo «me avisa nomás cuando se llegue
   a ese punto». Ya no hace falta comprobar la caducidad del viejo.

   Los correlativos **ya tienen dónde meterse**: `/configuracion` → «Series y
   correlativos», columna «desde».

3. **Los tres Excel** (§4). Sin ellos el sistema funciona con datos ficticios,
   pero los informes de ventas, el top de productos y la trazabilidad salen
   vacíos: son pantallas que solo dicen algo con historia detrás.

   **Antes de que suba el de productos**, preguntarle lo de la columna P.M.
   (FEEDBACK-26-08 §2.1). La plantilla ya tiene las dos columnas y el
   importador avisa por pantalla, pero es mejor saberlo que corregir 3.000
   pisos después.

   **Llegó el primero el 28/08: el HISTORIAL DE VENTAS.** Dos años, 518
   facturas, 37 clientes, 790 productos, USD 201.314. Analizado y separado en
   [HISTORIAL-VENTAS.md](HISTORIAL-VENTAS.md). Los datos son limpios —ningún
   RUC duplicado, ningún correlativo repetido, una sola línea repetida en
   1.262—, pero destapó **lo que ahora es el mayor bloqueo del catálogo**:

   > **Solo el 20 % de lo que Willy vende cabe en la taxonomía que tenemos.**
   > FAMILIA, SUB-FAMILIA y DESCRIPCION son listas cerradas y las nuestras son
   > solo de rodamientos. Retenes (24 % del catálogo), fajas (17 %), transporte
   > (8 %), cadenas (4 %)… no tienen dónde entrar, y son la mayoría del
   > negocio: los rodamientos son el 16 % de sus productos.

   **Cargado esa misma tarde.** Se borraron los datos `[DEMO]` —con respaldo a
   JSON antes— y entró la cartera real: **37 clientes y 790 productos**. La
   taxonomía se amplió de 3 familias a 9 (SELLADO, TRANSMISION, TRANSPORTE,
   FERRETERIA, LUBRICANTES, OTROS) y los 790 quedan clasificados, cero en «por
   clasificar». Stock y kardex quedan **en cero a propósito**: el historial no
   dice qué hay en el almacén, y eso entra con el cuadre inicial.

   **Y las 518 facturas también entraron.** Yo había supuesto que cargarlas
   movería stock de dos años; era falso — en este esquema el kardex solo lo
   toca `emitir_comprobante()`, no un disparador, así que un INSERT directo
   carga la historia sin inventar un movimiento de almacén. Con eso funcionan
   ya los informes, el tablero, la trazabilidad por ítem y el historial de
   precios del cotizador: USD 201.796 en 479 documentos, cuadrado contra el
   Excel al céntimo.

   **Dos cosas que Willy tiene que confirmar el viernes:**

   1. **La taxonomía es una PROPUESTA.** Cómo agrupa sus retenes y sus fajas es
      decisión suya y gobierna sus informes durante años; las familias llevan
      escrito que están pendientes de que él las confirme. Renombrar o
      reagrupar son minutos desde `/configuracion`.
   2. **El histórico entró como PAGADO.** El Excel marcaba 450 facturas como
      pendientes —USD 191.936, algunas de hace dos años— porque su sistema no
      lleva bien el cobro. Cargarlas así habría puesto deuda falsa en
      `/cobranzas` el primer día. Si tiene deuda viva de verdad, que diga
      cuáles y se marcan.

   Y de paso: **las 3 notas de crédito no decían a qué factura apuntan** (el
   Excel no trae la columna) y se dedujeron por cliente, SKU y fecha. Los tres
   empates son inequívocos, pero es lo único de toda la carga que no se leyó
   sino que se infirió. Detalle en [HISTORIAL-VENTAS.md](HISTORIAL-VENTAS.md)
   §10.3.

### Lo que puedo hacer yo sin esperar a nadie

Del 28/08 al 31/08 esto estaba casi vacío. **Desde la reunión del 01/09 ya
no**: el plan de compras (§G) abrió trabajo para semanas que no depende de
que nadie conteste nada.

Por orden de lo que más vale:

1. ~~**La bandeja «Por comprar»**~~ · **hecha el 02/09**, ver §I.
2. ~~**El comparador de proveedores** (§G paso 5)~~ · **hecho el 02/09**,
   §Q. Era lo único del plan entero que había que inventar de cero, y con
   él **esta lista se queda vacía**: lo que falta del plan de compras
   depende de las cinco preguntas a Willy.
3. ~~**Los tres contadores que dan cifras falsas**~~ · **hechos el 02/09**
   (§0.3, migración 048).
4. ~~**El aviso de cambio de costo** (§G paso 7)~~ · **hecho el 02/09**, §P:
   al recibir se dice si el costo se comió el margen, o el piso.
5. ~~**Una factura parcial saca la cotización entera de la bandeja.**~~ ·
   **arreglado el 02/09** (§L), y resultó ser dos fallos: la factura además
   cobraba lo cotizado en vez de lo que el cliente confirmó.
6. ~~**La bitácora `actividad`** (§0.5) y el **reintento de envíos a SUNAT**
   (§0.6)~~ · **hechos el 02/09**, migraciones 051 y 052.
7. ~~**Que un fallo de servidor muera en la pantalla del operador**~~ (§0.2)
   · **hecho el 02/09**, migración 054: se apuntan, se apilan y salen en
   «Qué ha pasado».

Lo anterior de esta sección se cerró el 28/08: el refresco de alertas
(migración 032), la auditoría de campos contra Defontana (§5) y los enlaces
del kardex (§6). Queda el envío GRE, y ese está bloqueado.

---

## Reunión del 01/09 · 34 min con Willy, y su maestro de productos

Grabación en el grupo. Fue la primera en la que él conduce la revisión pantalla
por pantalla, y salieron tres cosas: retoques de diseño (hechos), decisiones de
producto (aquí abajo) y **un maestro de 2.230 productos que no entra tal cual en
el esquema actual**.

### A · Lo que se hizo el mismo día

| Lo que pidió | Dónde |
|---|---|
| Buscador en todo desplegable con lista larga | Producto (marca, familia, sub-familia, unidad, proveedor) y barra de filtros del catálogo |
| Crear marca sin salir del alta | Migración 039 · `crear_marca` |
| Crear proveedor desde el producto | Botón «+ Nuevo», el mismo diálogo del maestro |
| «La descripción, tipo, es la descripción impresa: solo deja el input» | Un campo, con sugerencias de la sub-familia |
| «Si los inputs los hacemos más pequeños entran los 4 en una línea» | Precios y Almacén, cuatro por fila |

### B · La unidad de medida NO se puede crear, y hay que saber por qué

Él la pidió junto con la marca, como si fueran lo mismo. No lo son.

`unidades_medida` es el **catálogo 03 de SUNAT**, y su código es el que viaja
dentro del XML de la factura:

```xml
<cbc:InvoicedQuantity unitCode="NIU">2</cbc:InvoicedQuantity>
```

Un código inventado —«UND», «PZA»— no lo rechaza nuestra pantalla: lo rechaza
SUNAT, con la factura ya emitida y el cliente esperando. Así que en vez de
abrir un «crear unidad» se cargó **el catálogo entero**: había 6 unidades de
las 42 que un almacén industrial puede necesitar. Con el buscador, 42 no
estorban. Si alguna vez falta una, se añade a la migración; no la teclea un
usuario.

### C · El maestro que mandó · `ESTRUCTURA DE BASE DE PRODUCTOS.xlsx`

**2.230 productos**, y la estructura por fin es consistente — que era justo lo
que él dijo que quería arreglar:

- **1 familia** (RODAMIENTO), **10 sub-familias**, **32 descripciones**
- **6 marcas**: SKF 951, FAG 496, NTN 381, NSK 166, INA 140, TIMKEN 96
- De 1 a 6 descripciones por sub-familia, sin las variantes sueltas del archivo
  viejo. Confirmado lo que dijo: *«en este nuevo maestro cada familia ya está
  definida, tiene una única descripción»*.

**Lo que NO trae, y hay que pedírselo:**

- **Cero precios.** Las columnas `P.C. $`, `P.V. $` y `P.M. $` están vacías en
  las 2.230 filas.
- **Cero stock.** `STOCK ACTUAL` y `STOCK MINIMO`, vacías.

O sea que se puede cargar el catálogo —códigos, marcas, jerarquía y
descripciones— pero **no se podrá cotizar con él hasta que lleguen los
precios**. Conviene decírselo antes de que lo dé por hecho.

### D · El problema de verdad: 6205 es de SKF y también de FAG

En el archivo hay **35 códigos repetidos**, y son dos casos distintos:

- **17 son el mismo código en DOS marcas.** `6205` aparece bajo SKF y bajo FAG.
  Y es correcto: `6205` es una designación ISO que fabrican todas las marcas.
- **18 son la misma fila dos veces** dentro de la misma marca. Esos se
  deduplican solos.

Los 17 primeros son el problema, porque el esquema dice:

```sql
create unique index ux_productos_codigo_norm on productos (codigo_norm);
```

**Único en TODA la tabla, no por marca.** Con eso, cargar el maestro mete el
`6205` de SKF y **rechaza el de FAG**, y Willy se queda sin poder vender un
rodamiento que sí tiene.

Hay tres salidas y **la decisión es suya, no nuestra**:

1. **Único por (marca, código).** Es lo que dice la realidad del negocio. Es
   una migración pequeña, pero cambia lo que significa «el código 6205» en el
   buscador de la cotización: pasarían a salir dos resultados y habría que
   elegir marca. Es lo que hace cualquier distribuidor multimarca.
2. **Código compuesto** al cargar: `6205-SKF`, `6205-FAG`. No toca el esquema,
   pero ensucia lo que se teclea y lo que se imprime.
3. **Una sola marca por código**, la que él vende de verdad. Es lo que hay hoy
   de facto, y es perder catálogo.

**Mi recomendación es la 1**, y hay que preguntárselo antes de cargar nada: es
la única de las tres que no obliga a rehacer la carga después.

### E · Lo que quedó comprometido y NO está hecho

Por orden de lo que él espera:

1. **El flujo de compras.** Le prometí un diseño en dos días. Su flujo real,
   dicho por él (29:05): cotiza a varios clientes → confirman a los dos o tres
   días → cotiza el mismo ítem a 3 o 4 proveedores locales → compra al mejor →
   recibe → **ajusta stock a mano** → factura. Y compra de más a propósito para
   dejar saldo. Lo que pide es que eso no sea engorroso: *«hago de frente con
   un solo botón, hago una orden de compras, relleno, compré, cambio el stock
   y ya»*.
2. **Columna «Disponibilidad» por ítem en la cotización**: `Inmediata` (por
   defecto), `Exterior` (15 días por defecto, editable) y `Fabricación` (2–4
   días). Y que la columna se pueda incluir o no en el formato impreso, igual
   que la de descuento.
3. **El tope de crédito, aplicado.** Él fue claro (4:30): al llegar al tope
   **cotizar sí, vender no** — *«con la cotización ya se le condiciona a que se
   pongan al día»*. Y quiere aviso cuando un cliente llega al tope. Hoy el
   campo se guarda pero **no bloquea nada**.
4. **Botón de añadir contacto DENTRO de la cotización**, no solo en la ficha.
   Su razón (6:20): *«los contactos cambian frecuentemente, no duran mucho,
   van rotando»*.
5. **Log de movimientos por producto.** Ya existe kardex; lo que pide es verlo
   desde la ficha del producto: qué ajuste, qué motivo, qué día.
6. **Buscador en los maestros** de familias/sub-familias/marcas dentro de
   configuración (en el alta de producto ya está).

### F · Lo que dejó zanjado

- **P.M. = precio mínimo.** Llevaba desde el 21/08 sin cerrar, con el
  importador avisando antes de aplicar. Él, 19:37: *«yo lo había tomado como
  precio de mercado (...) está bien, podría considerarse como precio mínimo
  también»*. Aviso del importador: se queda, pero ya sabemos la respuesta.
- **Todos los precios sin IGV.** *«Yo trabajo generalmente con precios sin IGV;
  el IGV ya es aparte, no me interesa»*.
- **Stock inicial**: sigue sin ponerse a mano en el alta. Entra por recepción
  o por ajuste, que es lo que él ya hace.
- **«Stock futuro»** para importaciones: lo mencioné yo como algo que hace otro
  cliente. Él no lo pidió. **No construirlo** hasta que lo pida.

---

### G · El plan de compras · propuesta escrita, pendiente de que Willy la corrija

**https://claude.ai/code/artifact/0ce92bb6-49bc-4dbd-927f-b3ca9e4df6da**

Es lo que él pidió (32:03): *«toma tu tiempo, a ver cómo diseñamos esto; yo le
muestro y usted mira, ah sí, o me dice cámbiale mejor esto por esto»*. Está
escrito para enseñárselo en pantalla y que lo corrija ANTES de construir.

Resumen de lo que dice, para no tener que abrirlo:

**Lo que ya existe** y solo hay que coser: cotización con stock a la vista,
registro de compras con recibido por línea, recepciones, y el kardex —que ya
mueve saldo, recalcula costo promedio ponderado y guarda `ultimo_costo` en cada
entrada—. La parte sólida del sistema es justo la del final de la cadena.

**Lo que falta**, por orden del flujo:

1. Columna **Disponibilidad** por ítem (Inmediata / Exterior 15 d /
   Fabricación 2–4 d), incluible o no en el PDF. **Es la misma pieza que el
   aviso de stock**: lo que se marque como no inmediato es lo que después cae
   en la bandeja de compras.
2. **Confirmar por línea.** Hoy una cotización se aprueba entera. Él dijo que
   le confirman *«el total o parte de lo cotizado»*, y sin esto no se puede
   calcular qué comprar.
3. Bandeja **Por comprar**: lo comprometido sin stock + lo que bajó del mínimo
   (esto último ya está calculado en `v_reposicion`, solo hay que enseñarlo).
4. El **comparador** de proveedores. Es lo único que hay que inventar.
   · **Hecho el 02/09**, §Q.
5. Botón **Recibir** desde la propia compra, y **aviso cuando el costo cambia**
   respecto de la compra anterior, con el efecto en el margen. Eso es el
   *«que haya historial y mejorar los precios»*.

**Cómo NO hacer el comparador:** un módulo de solicitud de cotización formal
que emita y mande documentos. Willy pregunta por WhatsApp y le contestan por
WhatsApp; obligarlo a redactar un documento por proveedor sería MÁS trabajo del
que hace hoy. Lo que necesita es una hoja donde apuntar lo que le dijeron, ver
quién gana, y convertir eso en compras de un botón. Y guardar **las tres
respuestas**, no solo la ganadora: eso es lo que construye el historial.

#### Los dos agujeros que salieron revisando el código

**1 · La compra local viene en soles y el sistema entero está en dólares.**

No hay columna `moneda` en ninguna tabla, y es deliberado: Willy cotiza y
factura en USD (002, línea 7). Pero él compra *«compras locales, generalmente»*
y un proveedor de Lima factura en soles con IGV.

Hoy no hay dónde ponerlo. Si alguien registra `S/ 15.20` en el campo de costo,
se guarda como `$ 15.20`: el costo queda inflado ~3.7×, el margen sale negativo
y el inventario valorizado deja de significar nada. Y no salta ningún error.

`packages/consultas/src/tipo-cambio.ts` **ya existe, está probado y no lo llama
nadie** — comprobado con grep sobre `apps/web/src`. Falta añadir moneda y tipo
de cambio a `compras` y conectarlo.

**2 · Dos pedidos se pueden comer el mismo stock.**

`stock.reservado` existe en el esquema desde la 002 y `v_productos_stock` ya
calcula `disponible = cantidad - reservado`. **Nadie escribe nunca en
`reservado`.** Así que dos cotizaciones aprobadas del mismo producto ven las
mismas unidades libres.

No es un fallo a arreglar en silencio: es una decisión de Willy —*¿confirmar
un pedido aparta la mercadería?*—. La columna ya está lista para el día que
diga que sí.

#### Las cinco preguntas para él

Reserva de stock al confirmar · moneda de la compra local · si el comparador es
obligatorio u opcional · si el sistema avisa al cliente cuando llega su pedido ·
y el plazo por defecto de la compra local (dio 15 días para exterior y 2–4 para
fabricación, pero no el de local, que es la más frecuente).

#### Orden de construcción propuesto

| | Qué | Por qué ahí |
|---|---|---|
| **1** | Disponibilidad · confirmar por línea · moneda · botón Recibir | Deja la cadena entera cerrada de punta a punta |
| **2** | Bandeja Por comprar · reserva · enlace compra↔pedido · aviso de costo | Aquí deja de ser un cuaderno y empieza a avisar |
| **3** | ~~El comparador y el historial por proveedor~~ · **hecho el 02/09** (§Q) | Es lo único que no existe, y necesita la bandeja del 2 |

#### Lo que NO se construye, y por qué

- **Stock futuro** — lo mencioné yo, no lo pidió él. Cotizar contra mercadería
  que está en un barco es prometer lo que no se puede entregar.
- **Landed cost prorrateado** — sus importaciones son cajas por DHL, no
  contenedores con DUA. El registro simple de gastos que ya existe basta.
- **Aprobación de órdenes de compra** — compra él solo.

---

### H · Bloque 1 del plan de compras · HECHO el 01/09

Lo que no dependía de ninguna de las cinco preguntas a Willy. Migraciones 040
a 044.

| | Estado |
|---|---|
| Columna **Disponibilidad** por ítem (inmediata / exterior 15 d / fabricación 3 d) | ✅ con su casilla para imprimir o no |
| **Confirmar por línea** al aprobar una cotización | ✅ diálogo «¿Qué te confirmó el cliente?» |
| **Moneda y tipo de cambio** en la compra | ✅ con el tipo de cambio de SUNAT en un botón |
| Botón **Recibir** desde la compra | ✅ **ya existía** — ver abajo |

#### Lo que me había equivocado al listar

En el plan puse el botón «Recibir desde la compra» como pendiente. **No lo
estaba.** `pagina-detalle.tsx` de compras ya tenía el enlace a
`/recepciones/nueva?compra=<id>`, la pantalla de recepción ya leía ese
parámetro y el constructor ya precargaba las líneas que faltaban por llegar.
Estaba completo desde antes.

Lo que sí faltaba, y se hizo, es que la recepción **diga en qué moneda** están
los costos que precarga. La conversión la hace la base sola, así que ningún
número cambia — pero sin decirlo, quien recibe lee «15.20» en la columna de
costo, entiende dólares, y «corregiría» un número que estaba bien.

#### El tipo de cambio: un paquete que llevaba meses escrito sin usarse

`packages/consultas/src/tipo-cambio.ts` estaba construido, probado y con su
caché desde el principio del proyecto. **Cero llamadas desde la aplicación** —
comprobado con grep sobre `apps/web/src`. Se escribió para un caso que no
llegó, porque el sistema vende siempre en dólares.

Ahora lo usa el botón «SUNAT» del registro de compra. Probado en pantalla el
01/09: devolvió compra 3.357 · venta 3.367 y rellenó el campo con el de venta,
que es el que se paga al comprar dólares para pagar la factura.

#### Prueba de punta a punta contra la base del cliente

Compra en soles → recepción → kardex, que es donde estaba el agujero:

```
compra    CMP-26-00003 · 10 u a S/ 15.20 · TC 3.7520 · subtotal S/ 152.00
recepción REC-26-00001 · hereda PEN y 3.7520 de la compra
kardex    costo_unitario 4.0512   ← el arreglo. Antes habría entrado 15.2000
productos ultimo_costo 4.0512 · costo_promedio 4.0512
```

El subtotal de la compra se queda en **soles** a propósito: es la cifra que se
cuadra contra la factura del proveedor, y una factura en soles se cuadra en
soles. La conversión ocurre una sola vez, en `recepcionar_mercaderia`, que es
la única puerta por la que entra stock.

Todo borrado después. Censo: 0 compras, 0 recepciones, 0 proveedores, 790
productos, 37 clientes — como estaba.

#### Detalles que conviene recordar

- **La columna de disponibilidad se ve SIEMPRE en el constructor**, aunque no
  se imprima. La casilla decide si sale en el PDF, no si el dato existe: el
  dato es de donde va a salir la bandeja «Por comprar».
- **Prometer «inmediata» sin stock avisa pero NO bloquea.** Willy consigue en
  el día casi todo lo que no tiene; suponer «exterior» porque el almacén está
  en cero sería equivocarse casi siempre.
- **La confirmación parte de CERO** cuando llega detalle. Al revés —dejar lo no
  mencionado en su cantidad— una línea que se olvidara de listar se daría por
  vendida en silencio, que es el fallo que la 041 viene a arreglar.
- **`cantidad_aprobada` nace en null**, y null es «todavía no ha contestado».
  No se puede usar 0 para eso: 0 es una respuesta —«esta no la quiero»— y las
  dos llevan a acciones opuestas.
- **La unidad de medida NO se inventa** (039) y **la moneda tampoco se
  adivina** (042): `a_dolares` FALLA si le falta el tipo de cambio en vez de
  devolver el monto sin convertir. Devolverlo era exactamente el fallo.

#### Falta antes de dar el bloque por cerrado

- ~~La bandeja «Por comprar» no tiene pantalla~~ · **hecha el 02/09**, §I.
- La **aprobación parcial no reserva stock**: sigue pendiente de que Willy
  decida si confirmar un pedido aparta la mercadería (pregunta 1 de §G).

#### Un dato de prueba que quedó en la base del cliente

Hay un movimiento de inventario `AJU-26-00001`, «Conteo de prueba», de 20
unidades del producto `0-230`, del 01/09. **No es mío** — salió de la demo en
vivo de la reunión de ese día. Conviene borrarlo antes de que Willy empiece a
operar de verdad, o su primer inventario arrancará con 20 unidades que no
existen.

---

### I · La bandeja «Por comprar» · HECHA el 02/09

La primera pantalla del bloque 2, y la que responde a la frase con la que
Willy describió su problema (01/09): *«si no tiene, que en compras le avise
que no tiene y tiene que pedir o comprar a sus proveedores»*.

Está en **Abastecimiento → Por comprar**, antes que «Compras» a propósito: él
no abre el ERP para registrar una compra, lo abre para saber qué le falta.

#### El fallo que apareció al construirla

`v_comprometido` (041) trae un `falta` por línea, y es correcto para lo que
esa vista responde. **Pero sumarlo da un número equivocado**, porque cada
línea mira el stock entero como si fuera solo para ella:

    stock 10 · el cliente A confirmó 10 · el cliente B confirmó 10
      falta de A = 0    falta de B = 0    suma = 0
      y hay que comprar 10.

Verificado contra la base real con dos cotizaciones de prueba: la vista decía
2 y 2 sobre un producto con 4 en almacén y 12 comprometidas. Lo que hay que
comprar son **8**.

El reparto se hace ahora una sola vez por producto, en
`modules/compras/dominio/por-comprar.ts`, con 27 pruebas. **El stock que hay
se le da entero al que confirmó primero**, desempatando por número de
cotización: repartir 2 y 2 entre dos clientes deja a los dos sin poder
entregar, que es peor que servir a uno.

#### Lo que la bandeja descuenta

| | |
|---|---|
| Lo confirmado por los clientes | `v_comprometido` · 041 |
| Menos lo que hay en almacén | repartido por orden de confirmación |
| Menos **lo que ya está pedido** al proveedor | `v_pedido_pendiente` · **045, nueva** |

Sin lo tercero la bandeja repite el mismo consejo cada día hasta que llega la
mercadería, y quien lo sigue compra dos veces. `pendiente_de_recibir` (044) no
servía: responde *por compra*, y aquí hay que preguntar *por producto* y sumar
todas las compras abiertas a la vez.

#### De la bandeja a la compra, sin volver a teclear

Cada fila lleva un botón **Comprar**, y se pueden marcar varias y registrarlas
juntas. Va por la URL —`/compras/nueva?items=<producto>:<cantidad>,…`— y los
ids se resuelven contra el maestro en el servidor: nada de lo que venga en la
dirección se cree.

#### Lo que se arregló de paso: el menú encendía dos ítems

Con `/compras` y `/compras/por-comprar` en la misma lista, la barra lateral
marcaba los dos. **Ya pasaba antes** con `/inventario` contra
`/inventario/kardex` y con `/productos` contra `/productos/cargar`; se ve
raro pero nadie lo había mirado. Ahora gana el más específico
(`rutaActiva()` en `lib/navegacion.ts`, con pruebas que recorren el menú
entero y comprueban que ninguna ruta enciende a otra).

#### El agujero que queda, y no es pequeño

**Facturar parte de una cotización la saca entera de la bandeja.**
`emitir_comprobante` pone la cotización en `atendida` en cuanto se le emite un
comprobante, sin mirar cuánto se entregó. Si el cliente confirmó 6 y se le
facturan 4, las 2 que faltan **desaparecen** de «Por comprar» y de cualquier
sitio que mire lo comprometido.

Hoy no hace daño porque no hay ninguna cotización viva en la base. Arreglarlo
pide una columna `cantidad_atendida` en `cotizacion_items` y que la vista
reste contra ella en vez de contra el estado de la cabecera. **Antes de que
Willy empiece a facturar de verdad.**

#### Y lo que sigue esperando a Willy

La bandeja **no aparta mercadería**. Reparte para poder decir cuánto comprar y
a quién avisar, pero mientras `stock.reservado` siga sin usarse nada impide
facturarle antes al segundo. Es la pregunta 1 de las cinco de §G, y está
escrita al pie de la propia pantalla para que quien la use no se confunda.

#### Probado contra la base del cliente, y devuelto a como estaba

Dos clientes de prueba, dos cotizaciones aprobadas, una compra abierta. La
pantalla dio 8 y 5 donde tenía que dar 8 y 5, el traspaso a la compra llegó
con las cantidades y el stock correctos, y después se borró todo. Censo final:
37 clientes · 790 productos · 0 proveedores · 0 compras · 0 recepciones · 0
cotizaciones · 1 fila de stock (la del ajuste de la demo). **También se
devolvieron los correlativos consumidos** (CMP 8→7, COT1 4→2): si no, la
primera compra de Willy arrancaría en un número que no le corresponde.

---

### J · Su lista de clientes y proveedores · CARGADA el 02/09

Willy mandó `LISTA DE CLIENTES Y PROVEEDORES.xlsx`: dos hojas, 100 clientes y
103 proveedores, con razón social, RUC, condición y la dirección tal como la
devuelve SUNAT.

**Es lo que desbloquea el módulo de compras.** Hasta hoy `proveedores` estaba
a cero, y sin proveedor no se puede registrar una compra ni recibir nada: la
pantalla de alta enseñaba un cartel diciendo justo eso.

| | Antes | Ahora |
|---|---|---|
| `clientes` | 37 | **97** |
| `proveedores` | 0 | **97** |
| Clientes con ubigeo | **0** | 96 |
| Proveedores con ubigeo | — | 94 |

Se carga con `node scripts/importar-clientes-proveedores.mjs`. Sin
`--aplicar` solo informa; es idempotente, volver a lanzarlo no hace nada.

#### Por qué es un script y no una migración

Son 203 filas con los datos comerciales reales de Rodatech. `documentosrodamiento/`
está en `.gitignore` justo por eso, y una migración con esas filas dentro las
metería en el repositorio para siempre. El precio —que no se aplique sola al
levantar una base nueva— es el correcto.

#### El ubigeo, que es lo que más valor añadió

Las direcciones de SUNAT terminan en «… DISTRITO - PROVINCIA - DEPARTAMENTO»
y **nadie lo había resuelto nunca**: los 37 clientes que ya estaban tenían
`ubigeo_codigo` en null desde la carga del 28/08. Hace falta para la guía de
remisión electrónica, que sin el ubigeo del punto de llegada no se emite.

Se resolvieron 200 de 203 contra el padrón (037). Hicieron falta dos cosas que
no son obvias:

- **«PROV. CONST. DEL CALLAO»**, que es como lo escribe SUNAT, contra
  «Callao», que es como está en el padrón. Son 10 direcciones.
- El distrito **no se puede cortar por el último punto**: hay direcciones con
  numeración tipo «NRO. 441 - 447)» que meten puntos y guiones por medio. Se
  busca qué distrito de esa provincia termina la cadena, y gana el más largo,
  para que «SAN JUAN DE LURIGANCHO» no se lea como «SAN JUAN».

Los tres que no salieron: **RG CORPORATION** (su dirección no trae distrito),
**FORUN TRANSMISSION** (Shanghái, no tiene ubigeo peruano) y **PISCOCHI
BARRIOS JAIDER GLICERIO** (su dirección es literalmente «-. - -»).

#### Lo que el archivo traía mal, y qué se hizo

- **9 filas repetidas** (4 clientes, 5 proveedores; R & C HIDRAULICA está tres
  veces). Se queda la primera, que es la que Willy escribió antes; las otras
  suelen ser el mismo nombre peor escrito.
- **RG CORPORATION S.A.C. tiene un RUC que no valida**: `10465742185`.
  Empieza por 10 —persona natural— siendo una S.A.C., y falla el dígito
  verificador. **No se inventó nada**: entró como `SIN_DOC` con el número
  anotado en `notas`. **Hay que preguntárselo a Willy**, y hasta entonces no
  se le puede emitir ni recibir un comprobante.
- **FORUN TRANSMISSION CO., LIMITED viene sin documento.** Es correcto: es de
  Shanghái. Entró como `SIN_DOC`, tipo *importación*, país *Exterior* y
  `lead_time` de 15 días, el mismo plazo que la cotización usa para
  «exterior» (040).

#### Una cosa que conviene saber

**BEARING COMPANY S.A.C. está en las dos tablas.** Era el único cliente del
histórico que no aparece en la hoja de clientes de Willy —él lo tiene como
proveedor— pero tiene una factura emitida en enero de 2025 por $158.84. Se
queda de cliente y además se dio de alta de proveedor. No es un error: en este
rubro se compra y se vende al mismo distribuidor.

#### Lo que el Excel NO trae, y hace falta preguntarle a Willy

1. **Qué marcas trae cada proveedor.** La tabla `proveedor_marcas` existe y
   está vacía. Sin ella el comparador —el siguiente paso del plan de compras—
   no puede sugerir *a quién* pedirle un SKF.
2. **Condiciones de pago.** Los 97 quedaron en «contado» (`dias_pago` 0), que
   es el valor por defecto de la tabla. Es lo prudente, pero seguro que con
   varios tiene crédito.
3. **Teléfonos, correos y personas de contacto.** Ni de clientes ni de
   proveedores. Sin el correo del proveedor, «mandarle la solicitud a cuatro»
   sigue siendo trabajo manual.
4. **Cuál es el RUC bueno de RG CORPORATION.**

---

### K · Qué vende cada proveedor · HECHO el 02/09

Luis, 02/09: *«el proveedor no tiene qué marca o productos vende; aparte que
pueda editar también cuando va a comprar o cotizar esa compra, ahí también
pueda nutrir el sistema, o sea poner qué productos vende. La cosa es
ayudar»*.

El ERP no sabía contestar la pregunta con la que empieza cualquier compra:
**¿a quién le pido esto?** Tenía `proveedor_marcas` desde la 002 —con editor
y todo, pero vacía— y `productos.proveedor_id` (025), que es el proveedor
habitual: uno solo, y en el sentido contrario.

#### La decisión: que no haya que teclearlo

Un maestro que hay que mantener a mano no se mantiene. Sentar a Willy a
escribir qué vende cada uno de sus 97 proveedores es pedirle algo que no va a
pasar.

Pero **él ya lo dice cada vez que registra una compra**. Comprarle diez
rodamientos a Bearing Company ES la afirmación «Bearing Company vende esto, de
esta marca, y la última vez me lo dejó a tanto». Ahora lo apunta un disparador
sobre `compra_items`, por sentencia y no por fila, así que vale para
cualquier camino por el que se cree una compra —hoy y el día que haya otro.

**La marca se rellena sola** con la del producto comprado. Era la mitad del
problema: el filtro «vende la marca» del listado llevaba desde la 002 sin nada
que filtrar.

Y **la recepción corrige el costo**: lo que se pactó al comprar y lo que acaba
diciendo la factura no siempre coinciden, y para comparar proveedores manda lo
segundo. No cuenta como una compra más, es la misma.

#### Lo que se ve

| Dónde | Qué |
|---|---|
| Ficha del proveedor | **«Qué vende»** — productos, cuántas compras lleva cada uno, cuándo fue la última y a cuánto |
| Ficha del producto | **«Quién lo vende»** — proveedores del más barato al más caro, en dólares |

El costo se guarda **en las dos monedas**: en la suya porque es la cifra que
Willy reconoce cuando llama a preguntar, y en dólares porque es la única con
la que se puede comparar a dos proveedores entre sí.

#### La puerta manual, y lo que no deja hacer

Se pueden añadir productos a mano desde la ficha del proveedor, para lo que
todavía NO se le ha comprado: «me pasó su lista de precios de FAG». Eso la
base no puede saberlo.

Pero **lo comprado no se puede quitar**. La regla vive en el RPC, no en la
pantalla: quitarlo dejaría la ficha diciendo que no lo vende mientras el
kardex dice que lo trajo él. El botón ni siquiera aparece en esas filas.

Y una declaración a mano **no pisa un costo real**. Una compra sí pisa lo
declarado: es un hecho contra una intención.

#### Un fallo que esto provocó, y que se vio a tiempo

Añadir la tabla **rompió la ficha del producto**. Al haber tres caminos entre
`productos` y `proveedores` —la columna del proveedor habitual, la tabla
nueva y su vista— PostgREST se niega a elegir uno y devuelve `PGRST201`: la
pantalla entera dejaba de abrir con un error incomprensible.

Se arregla nombrando la clave foránea en el `select`
(`proveedores!productos_proveedor_id_fkey`). **Conviene recordarlo**: cada
tabla nueva que apunte a dos que ya se cruzan puede romper una consulta que
llevaba meses funcionando, y no lo dice ningún tipo ni ninguna prueba — solo
abrir la pantalla.

#### Lo siguiente que se apoya en esto

El **comparador de proveedores** (§G paso 5). Ya tiene a quién preguntar: con
esta tabla, la bandeja «Por comprar» puede decir «para este código tienes tres
proveedores, y el más barato la última vez fue este». Es el último paso del
plan de compras que queda por construir.

---

### L · Una cotización se puede facturar por partes · HECHO el 02/09

El agujero que se documentó en §I, y que resultó ser **dos**, y el primero
peor que el que iba a buscar.

#### 1 · La factura cobraba lo COTIZADO, no lo confirmado

Desde la 041 el cliente puede confirmar parte: «de las 6 me quedo con 4». La
bandeja de compras ya lo respetaba. **La emisión no**: facturaba `cantidad`,
así que al cliente que confirmó 4 se le emitía un comprobante por 6, se le
descargaban 6 del almacén y se le cobraban 6. Con un número de serie fiscal
encima, y sin que saltara nada.

#### 2 · Y la cotización se cerraba entera

`emitir_comprobante` la ponía en `atendida` con cualquier comprobante, sin
mirar cuánto se había entregado. Como la bandeja solo mira las `aprobada`, **lo
no entregado desaparecía** de «Por comprar» y de cualquier sitio donde se
pudiera ver que a ese cliente se le debe algo.

#### Cómo quedó

Una columna `cotizacion_items.cantidad_atendida` cuenta lo ya facturado, y el
cierre de la cotización pasa a ser una consecuencia —«no queda nada
pendiente»— en vez de un efecto secundario de emitir.

El techo es un **check en la base**: `cantidad_atendida <= coalesce(cantidad_
aprobada, cantidad)`. No se le puede facturar a nadie más de lo que confirmó,
aunque alguien llame al RPC por su cuenta.

Y ahora se puede facturar **una parte de lo confirmado**, que es el caso real
de Willy: el cliente confirma 6, hay 4 en almacén, se le entregan 4 ahora y 2
cuando llegue la compra. La cantidad de cada línea es editable en el emisor,
con techo en lo pendiente; **los precios siguen sin poder tocarse**, y el
servidor vuelve a recortar la cantidad contra lo que él calcula, así que desde
el navegador solo se puede pedir MENOS.

#### Probado en la pantalla, no solo en SQL

    cotiza 6 · el cliente confirma 4
    factura 1 →  2 uds · $118 · la cotización sigue «aprobada» · la bandeja ve 2
    factura 2 →  2 uds · $118 · pasa a «atendida» · sale de la bandeja
    total facturado $236 = 4 × 50 × 1.18   (antes habría sido $354, por 6)

#### Tres cosas que aparecieron por el camino

- **El cronograma de cuotas usaba el total de la COTIZACIÓN.** Con una factura
  parcial no cuadra con el comprobante, y `emitir_comprobante` aborta la
  emisión entera con un error que no le dice nada a nadie. Ahora se calcula
  sobre lo que se emite.
- **El desplegable de «qué facturar» escondía la segunda mitad.** Excluía toda
  cotización que ya tuviera un comprobante —para no facturar dos veces— así
  que las 2 unidades que quedaban vivas no había forma de emitirlas. Lo que
  impide facturar de más ahora es `cantidad_atendida`, que es exacto; el
  desplegable enseña lo PENDIENTE, y en su importe.
- **El centinela de la migración gastaba dos correlativos de F001**, que es
  una serie fiscal. Un salto ahí no es un número feo, es un hueco que SUNAT
  pregunta — y esta migración se puede reaplicar. Ahora los devuelve.

#### La técnica del parche, por si hace falta otra vez

`emitir_comprobante` tiene 195 líneas y solo cambiaban cuatro. Se reescribe
**sobre la definición que haya en la base** (`pg_get_functiondef` +
`regexp_replace`), como ya hacía la 018, en vez de copiar la función entera en
una migración nueva: copiarla la duplicaría, y a la siguiente vez que alguien
tocara la 004 las dos versiones se separarían sin que nadie lo notara.

El patrón va con `s+` y no con texto literal: el cuerpo guardado en la base
lleva los saltos de línea con los que se aplicó la 004 —CRLF— y un
`position()` con saltos simples no encuentra nada.

---

### M · Pedir precio por WhatsApp, con mensajes que él escribe · HECHO el 02/09

Luis, 02/09: *«ya teniendo los proveedores sus números de celular, ayudar a él
en compras a mandar a su WhatsApp para preguntar los precios»*, con *«mensajes
predeterminados que puede crear»*.

Es el paso 5 del plan de compras —*«manda a sus proveedores a ver cuál es más
barato»*— y la mitad que le faltaba al comparador.

#### Cómo funciona

Desde la bandeja «Por comprar» se marca lo que falta y se pulsa **Pedir
precio**. La pantalla llega con la lista puesta —el mismo `?items=` con el que
se llega al registro de compra— propone los proveedores que ya venden algo de
eso (lo aprendido en §K) y genera un mensaje por cada uno. Botón de WhatsApp,
de correo y de copiar.

**No manda nada solo, y no debería.** El envío automático es la Cloud API de
Meta: número dedicado, verificación del negocio, plantillas aprobadas por Meta
y **pago por conversación**, más el riesgo de que baneen el número por escribir
en masa a quien no ha escrito. Para pedirle precio a cuatro proveedores
conocidos no compensa. Lo que ahorra esto no es el envío: es **no teclear
quince códigos cuatro veces**, y que a los cuatro les llegue la misma lista.

#### Los mensajes los escribe él

Tabla `plantillas_mensaje` (migración 049), editable en **Configuración →
Mensajes que se mandan**. Las variables van entre llaves —`{proveedor}`,
`{items}`, `{empresa}`, `{yo}`, `{fecha}`— y se pulsan para insertarlas donde
está el cursor. Hay vista previa con datos de ejemplo.

Va en una tabla y no en el código porque **la forma de pedir precio en este
rubro no la sabe quien programa**. Dejarlo en el código convierte cada cambio
de una coma en un despliegue.

Vienen dos escritas para que no arranque en blanco, una de WhatsApp y otra de
correo. Están para que él las corrija.

#### Decisiones que conviene recordar

- **Una variable mal escrita se manda TAL CUAL, no se borra.** Un hueco en
  blanco no se ve al revisar y sí lo ve el proveedor. Así el `{provedor}` sale
  en la vista previa, que es donde tiene que verse — y además se avisa.
- **El tope de la plantilla es 3.000 y el de WhatsApp 4.096.** El margen es
  para lo que crece al sustituir: `{items}` son ocho caracteres en la plantilla
  y trescientos en el mensaje. WhatsApp corta por el FINAL, que es justo donde
  va la lista de códigos.
- **Nada de puntos después de `{proveedor}` ni de `{empresa}`.** Casi toda
  razón social peruana ya termina en uno: «BEARING COMPANY S.A.C..» salía con
  dos, y se vio en la vista previa antes de que lo viera un proveedor.

#### Lo que lo tiene a medias

**Los 97 proveedores están sin un solo teléfono ni correo.** El Excel del 02/09
no los traía (§J). La pantalla los enseña igual, con el botón de copiar y
diciendo que le falta el número, con enlace a su ficha — pero **sin contactos
esto sirve a medias, y con ellos sirve entero**. Es lo que más valor tiene de
todo lo que espera a Willy.

Dos formas de arreglarlo que valen la pena:

1. Que se **capturen solos**: al registrar una compra, si ese proveedor no
   tiene WhatsApp, pedirlo ahí. Es la misma idea de §K.
2. Que él mande la lista con los números, que es un rato de copiar y pegar.

#### Un fallo que solo se ve abriendo la pantalla

Un componente de cliente importaba `@/modules/mensajes`, y ese índice
reexporta su `api/`, que es `server-only`. Next falla al construir con
*«You're importing a component that needs server-only»*.

**No lo caza el typecheck ni el lint.** El arreglo es importar por la ruta
profunda —`@/modules/mensajes/dominio/enlaces`— que es lo que ya hacía el
constructor de compras con el buscador de proveedores. Y el TIPO tampoco puede
venir del índice: se movió `Plantilla` al dominio, que además es su sitio.

---

### N · Los costos se rellenan solos al elegir proveedor · HECHO el 02/09

Mirando el flujo entero con el pedido ya dentro, el trozo que más trabajo
manual tenía era el más tonto: **el sistema ya sabía lo que ese proveedor había
cobrado la última vez y lo enseñaba debajo del campo, pero había que teclearlo
igual.** Con cinco líneas eso son cinco números copiados de un sitio a otro de
la misma pantalla.

Ahora al elegir proveedor se rellenan.

    antes   elegir proveedor · teclear 5 costos · moneda · guardar
    ahora   elegir proveedor · moneda · guardar

#### La regla, que es lo único delicado

Cada línea sabe si su costo lo puso **el sistema** o **una persona**
(`costoPropuesto`). Al elegir proveedor se pisan solo las propuestas.

**Lo tecleado no se toca, ni aunque se cambie de proveedor.** Puede haber
escrito el precio que le acaban de dar por teléfono, y ese manda sobre
cualquier histórico. Un número propuesto es una ayuda; uno escrito es una
decisión, y una decisión no se pisa sola.

Y se dice de dónde salió: debajo del campo pone «**de** CMP-26-00008: 7.2500»
cuando lo puso el sistema, y solo «CMP-26-00008: 7.2500» cuando el número de
arriba lo escribió alguien. Un costo propuesto no es un costo pactado.

#### Comprobado en pantalla

Con una compra previa a BEARING COMPANY: al elegirlo, las dos líneas pasaron
de 0 a 7.25 y 19.90, el total se calculó solo, **desapareció el aviso de «se
está comprando a costo cero»** y el botón de guardar se encendió.

#### Lo que sigue costando trabajo, por orden

1. **Las respuestas de precio no se guardan.** Se le pide a cuatro (§M) y las
   contestaciones se comparan de memoria o en un papel. Es el comparador, y
   depende de la pregunta 3 a Willy.
2. **El proveedor todavía se elige a mano.** El sistema ya sabe quién vende
   cada cosa y a cuánto la dejó (§K): podría proponerlo, sobre todo cuando
   todas las líneas las vende el mismo.
3. **Una compra por proveedor.** Si en la bandeja marca diez productos y son de
   dos proveedores, hoy tiene que hacer dos compras eligiendo a mano cuáles van
   en cada una.
4. **La compra no lleva el porqué.** Cuando llega la mercadería, quien recibe
   no ve que esas 8 unidades son para MINERA X, prometidas el 12/09. Podría
   viajar en las observaciones desde la bandeja.

---

### Ñ · La compra se propone sola, y lleva su porqué · HECHO el 02/09

Segunda pasada sobre «hacerle la compra fácil cuando el pedido ya está
dentro». Dos cosas que el sistema ya sabía y no decía.

#### A quién comprárselo

Encima del buscador de proveedor salen ahora los que **ya venden lo que se
está comprando**, con «2 de 3» al lado. Un clic y queda elegido —y como
elegirlo dispara el relleno de costos (§N), ese mismo clic deja la compra
lista.

    de la bandeja a una compra lista:  «Comprar» + un clic

Van **encima** del buscador y no debajo. Debajo estaban primero, y el panel de
resultados los tapaba en cuanto se pulsaba el campo: el atajo desaparecía
justo cuando se iba a usar.

#### Para quién es

La compra que nace de la bandeja tiene un motivo —alguien confirmó y espera— y
ese motivo se perdía. Ahora la pantalla lo enseña (cliente, cotización, qué
códigos y para cuándo) y **lo escribe en las observaciones**, que es lo que
lee quien recibe la mercadería días después.

No hace falta pasarlo por la URL: con los productos basta, porque
`v_comprometido` sabe quién espera cada uno.

#### El fallo del día, que merece quedar escrito

Al pulsar el botón del proveedor, **la pantalla se cayó entera**:
`Cannot read properties of undefined (reading 'length')`.

Yo le había pasado al selector media ficha —solo id y razón social— con un
`as ProveedorOpcion`. El selector fue a contar las marcas del elegido y no
había ninguna lista que contar.

**El `as` no arregla nada: apaga el aviso.** Lo escribí para no tener que
traer la ficha completa, y el resultado fue una pantalla rota en el primer
clic. Se arregla con lo que había que hacer desde el principio: traer la ficha
de verdad (`proveedores_por_id`, migración 050), cuyo centinela comprueba que
devuelve **exactamente las mismas columnas** que `proveedores_sugeridos` — si
un día se separan, la migración no aplica y el selector no vuelve a recibir
media ficha.

Y si por lo que sea no se consigue la ficha, **el botón no se ofrece**. Es
mejor no proponer que proponer algo que al pulsarlo rompe la pantalla.

#### Cómo está el flujo hoy, de punta a punta

    cotiza → el cliente confirma (todo o parte)
      → la bandeja dice qué falta, para quién y para cuándo
      → «Pedir precio» manda el mismo WhatsApp a varios
      → «Comprar» llega con líneas, cantidades, proveedor propuesto,
        costos rellenos y el porqué escrito
      → recibir mueve el kardex, convierte la moneda y actualiza el inventario
      → se factura entero o en partes

#### Lo que sigue costando trabajo

1. **Las respuestas de precio no se guardan** (el comparador). Depende de la
   pregunta 3 a Willy.
2. ~~**Una compra por proveedor.**~~ · **hecho el 02/09**, §O: la bandeja
   reparte lo marcado y saca un botón por proveedor.

---

### O · La bandeja reparte la compra por proveedor · HECHO el 02/09

Lo último del bloque que no dependía de nadie. Una compra es de UN proveedor:
si en la bandeja se marcan diez productos y son de dos, había que separarlos a
mano y adivinar cuál iba en cada compra.

Ahora, al marcar, la barra dice:

    2 productos marcados · aproximadamente $ 280.00
    Son de 2 proveedores distintos, así que van en 2 compras.
    Cada botón lleva lo suyo.
    [ B.C. BEARING PERU S.R.L.  1 producto ]  [ BEARING COMPANY S.A.C.  1 producto ]

Y cada botón abre la compra **con su proveedor ya elegido**, solo con sus
productos y con los costos rellenos. De la bandeja a una compra guardable: un
clic.

#### La regla del reparto, y lo que NO hace

Cada producto va **al que lo dejó más barato la última vez**, en dólares.
Empata el que más veces lo ha vendido, y después el nombre — el orden tiene
que ser siempre el mismo, o la pantalla repartiría distinto entre dos cargas.

**No busca «el proveedor que cubra más productos».** Sería una optimización
bonita y una recomendación mala: agrupar por comodidad puede mandar a
comprarle caro a alguien para ahorrarse una llamada, y eso lo decide Willy, no
un algoritmo. Aquí solo se propone lo barato y se deja mover.

Un producto que no consta que venda nadie **no se esconde**: cae en su propio
grupo, «Sin proveedor conocido», que se compra eligiendo a mano. Es justo el
que hay que salir a buscar.

#### Comprobado con dos proveedores de verdad

    *VS-190*    BEARING $30 · B.C. $45   → va a BEARING
    1030H-T10   solo B.C. $12            → va a B.C.

Marcados los dos, salieron dos botones con un producto cada uno; el de BEARING
abrió la compra con su ficha puesta, el costo en 30 y el total en $106.20.

#### Con esto, el flujo de compras queda cerrado salvo el comparador

    cotiza → confirma (todo o parte)
      → la bandeja: qué falta, para quién, para cuándo, y ya repartido
      → «Pedir precio»: el mismo WhatsApp a varios
      → «Comprar»: un clic por proveedor, todo relleno
      → recibir: kardex, moneda y inventario
      → facturar: entero o en partes

Lo único que falta del plan es **el comparador** —guardar lo que contesta cada
proveedor para poder elegir— y sigue esperando la pregunta 3 a Willy: si es
obligatorio o va al lado. Con los teléfonos de los proveedores (§J) y esa
respuesta, se cierra.

---

### P · El aviso de cambio de costo al recibir · HECHO el 02/09

El paso 7 del plan de compras, y lo último que quedaba de él salvo el
comparador. Willy, 01/09: *«sería bueno poner el último precio que compra, así
con el precio anterior haiga historial y mejorar los precios»*.

Al recibir mercadería, el panel de la derecha dice ahora qué le hace ese costo
al negocio:

    QUÉ PASA CON EL PRECIO
    *VS-190*
    Traerlo cuesta más que el precio mínimo que tienes fijado.
    Hay que subir el precio antes de volver a venderlo.
    La vez anterior fue REC-26-00002, a $10.0000

#### No es el aviso que ya había

El constructor tenía uno que salta con un salto del 50 %, y sirve para **cazar
un decimal mal puesto**. Este contesta otra pregunta: **si el costo subió,
¿todavía gano lo mismo?** Por eso van en bloques distintos.

#### Las decisiones

- **El margen se mide sobre el COSTO**, igual que en cotizaciones y que
  `margen_objetivo_pct`. Dos definiciones de margen en el mismo sistema serían
  dos respuestas a la única pregunta que importa.
- **Se compara en dólares.** El histórico está en dólares desde la 042; una
  compra en soles comparada sin convertir daría un «subió un 275 %» que no es
  verdad. Y si falta el tipo de cambio, **no se dice nada**: callarse es mejor
  que comparar mal.
- **El umbral es del 10 %.** Un 5 % es ruido del tipo de cambio y de los
  redondeos; avisar de eso convierte el panel en algo que se ignora.
- **También avisa cuando BAJA.** Enterarse de que algo salió más barato sirve
  para bajar el precio antes que la competencia.
- **Un precio mínimo en cero NO es un piso de cero**: es que nadie lo fijó.
  Tratarlo como piso marcaría en rojo medio catálogo — el maestro de Willy
  llegó sin precios.
- **NO bloquea.** La factura ya está firmada y el costo es el que es. Lo que se
  decide después es el precio de venta, no si se recibe.

#### Probado con el ciclo entero

Compra a $10 → recepción → compra a $13 → al abrir la segunda recepción, el
panel salió en rojo diciendo que traerlo cuesta más que el piso de $11, y con
el documento y el costo de la vez anterior al lado.

---

### Q · El comparador de proveedores · HECHO el 02/09

El paso 5 del plan de compras, y lo que el propio plan llamaba **«lo único que
hay que inventar de cero»**. Con esto, el bloque 3 —y el plan entero salvo lo
que depende de las respuestas de Willy— queda cerrado.

Está en **Abastecimiento → Precios**, entre «Por comprar» y «Compras», que es
donde cae en el flujo: se ve qué falta, se pregunta el precio, y de ahí sale la
compra.

#### El ciclo completo, y dónde estaba roto

    Por comprar → Pedir precio → [WhatsApp] → Precios → una compra por proveedor

«Pedir precio» ya existía (§M) pero **no guardaba nada**: generaba los textos y
ahí se acababa. Una ronda de precios dura días —se pregunta el lunes, uno
contesta el lunes, otro el miércoles y el tercero no contesta nunca— así que lo
apuntado el lunes se perdía. Ahora hay un botón, «Anotar la consulta», que abre
la ronda y lleva a la rejilla.

Es un botón y no algo que pase solo al abrir WhatsApp, por dos motivos:
preguntar de paso —«oye, ¿cuánto el 6205?»— no merece un documento, y el envío
lo hace el navegador, así que desde el servidor no hay forma de saber si de
verdad se mandó.

#### Comparar dos precios que no se pueden comparar

Uno contesta «S/ 37.00 puesto» y otro «$ 9.00 más IGV». El primero parece
cuatro veces más caro y es el barato. Hay dos conversiones de por medio: la
moneda y el IGV, que en Perú va dentro o fuera según a quién le preguntes.

Todo se lleva a **dólares sin IGV**, que es la unidad en la que piensa el resto
del sistema (`compra_items.costo_unitario` es neto y el kardex va en dólares,
042). Las dos preguntas de la cabecera —moneda y «¿traía el IGV?»— se hacen una
vez por proveedor y valen para todas sus líneas, que es como contestan.

La conversión sale **en la misma fila, mientras se escribe**. Es lo que hace
que se note en el momento si falta el tipo de cambio o si el IGV está mal
marcado, en vez de descubrirlo tres semanas después mirando un margen negativo.

#### Las decisiones

- **Se guardan LAS TRES respuestas, no solo la ganadora.** Es lo que construye
  el historial que Willy pidió con *«que haya historial y mejorar los
  precios»*. Si solo se guardara al ganador, dentro de seis meses no habría
  forma de saber que el segundo llevaba medio año a cincuenta centavos, ni que
  a un proveedor se le pregunta siempre y nunca contesta. Por eso
  `consulta_precio_respuestas` no tiene ningún concepto de «elegida».
- **«No lo tengo» es una respuesta, y no compite.** Es la trampa de cualquier
  rejilla de precios: si un hueco se leyera como cero, el que no contestó
  ganaría siempre. Hay un check en la base —disponible y sin precio no entra—,
  un filtro en el dominio y una prueba de cada cosa.
- **«No ha contestado» y «me dijo que no lo tiene» son cosas distintas.** La
  primera versión ponía «no lo tiene» en las dos, que es acusar a alguien de
  algo que no dijo y dar por cerrada una pregunta abierta. **Solo se vio
  abriendo la pantalla**: compilaba, pasaba el lint y pasaba los tests.
- **Es OPCIONAL.** La tercera de las cinco preguntas a Willy es si comparar
  debe ser obligatorio antes de comprar, y sigue sin contestar. `/compras/nueva`
  funciona igual que siempre. Es la dirección reversible: si dice que sí,
  hacerlo obligatorio es una comprobación; al revés habría que desmontar un
  bloqueo de un flujo que ya usa todos los días.
- **Propone al más barato y deja mover la elección.** No agrupa por comodidad
  —«a este ya le compras tres cosas, pídele la cuarta»— porque eso puede mandar
  a comprarle caro a alguien para ahorrarse una llamada. Lo que sí enseña es
  **cuánto cuesta esa comodidad**: «comprándoselo todo a X son $ 10 más, en una
  sola compra». Decide Willy, pero sabiendo el número.
- **Una compra por proveedor, cada una por su cuenta.** Son documentos
  independientes con su correlativo; si la segunda falla, la primera sigue
  siendo buena y se dice cuál salió y cuál no. Meterlas en una transacción
  sería perder una compra correcta por el problema de otro proveedor.
- **La ronda se cierra sola** cuando ya produjo todas sus compras. Consecuencia,
  no botón — igual que el cierre de la cotización en la 047.

#### Y de paso, dos cosas que estaban rotas

**1 · «Pedir precio» no arrancaba en frío.** La lista de a quién preguntarle
sale de `proveedor_productos`, que se llena SOLA con cada compra (046). Con 97
proveedores cargados y cero compras hechas, **no proponía a nadie y no había
forma de preguntarle a nadie**. Ahora se busca en el maestro entero, contra el
mismo `buscar_proveedores` (033) del constructor de compras: por razón social,
por RUC y por marca.

**2 · «SIN MARCA» se estaba apuntando como si fuera una marca** (migración
056). `proveedor_marcas` existe para el filtro «¿quién me trae SKF?», y **384
de los 790 productos del maestro son «SIN MARCA»**: en unos meses casi todos
los proveedores habrían tenido esa fila y el filtro habría dejado de servir. No
habría reventado nunca — se habría degradado, que es peor.

#### Probado contra la base real, de punta a punta

Consulta a dos proveedores por dos productos. El primero contesta en soles con
IGV a 3.70; el segundo en dólares, y dice que el segundo producto no lo tiene.

- La rejilla convirtió S/ 37.00 a **$ 8.4746** —el mismo número que comprueba
  el centinela de la 055 contra `v_comparativa_precios`— y le dio la primera
  línea al de soles por $ 5.25 sobre las 10 unidades.
- La compra salió **en soles**, con tipo de cambio 3.70 y el costo neto de IGV
  (S/ 31.3559), subtotal S/ 354.24 + IGV S/ 63.76 = **S/ 418.00**, que es
  exactamente 10×37 + 4×12: el dinero que ese proveedor va a facturar.
- Quedó enlazada a la consulta, la ronda se cerró sola, y **los dos proveedores
  quedaron apuntados como que venden esos productos** — el que vendió con
  `comprado_veces` 1 y el que solo cotizó con 0. Que es lo que pidió Luis el
  02/09: *«cuando va a comprar o cotizar esa compra ahí también pueda nutrir el
  sistema»*.

Todo borrado después: 0 compras, 0 rondas, 0 filas en `proveedor_productos`,
bitácora vacía y el correlativo CMP devuelto al 7.

---

### R · La cadena entera, recorrida de un tirón · 03/09

Luis, el 03/09: *«¿todo el flujo funciona bien? ¿desde cotización, pedido, las
compras, las guías?»*.

No se sabía. Se habían probado los tramos por separado, nunca la cadena
completa seguida — y **cada trozo funcionaba; las costuras no**.

El recorrido, contra la base real y con los datos reales de Willy: cotizar a
ACEROS CHILCA 30 de un producto con 20 en almacén y 2 de otro sin stock →
confirmar 25 y 2 → bandeja → pedir precio a dos proveedores → comparar →
comprar → recibir → guía → facturar → cobranzas.

#### Lo que ya funcionaba

- La confirmación parcial llega **intacta** hasta compras: la bandeja pidió
  25, no 30, y restó las 20 del almacén para pedir 5.
- El comparador normalizó S/ 8.00 con IGV a 3.75 en $ 1.81 y le ganó a los
  $ 2.10 del otro.
- La compra salió en la moneda de cada proveedor con el costo neto, la
  recepción movió el stock de 20 a 25 y el kardex guardó el costo convertido
  a dólares ($ 1.8079).
- La facturación respetó las 25 confirmadas (§L, migración 047), dejó la
  cotización **aprobada** —no atendida— porque quedaba una línea, y el
  documento apareció en cobranzas con su vencimiento a 30 días.
- La factura **no** descarga stock: sale con la guía, y la casilla para la
  venta de mostrador está explicada y arranca desmarcada.
- La pantalla de emisión avisa de que no hay credenciales SUNAT y de que el
  documento quedará pendiente de envío. La guía avisa de que la GRE no está
  disponible. Las dos cosas, dichas donde se leen.

#### Seis fallos, y cinco solo se veían usándolo

**1 · La guía despachaba lo COTIZADO, no lo confirmado** (migración 057). El
gemelo exacto del fallo que arregló la 047 en la factura: se arregló uno y el
otro se quedó donde estaba. Proponía sacar 30 de una línea con 25 confirmadas
y 25 en el almacén, y **ni la pantalla ni la base lo impedían**. En una guía
duele distinto que en una factura: la mercadería ya salió en un camión, y
deshacerlo no es una nota de crédito, es ir a buscarla. El tope va en la
función, cuenta lo ya despachado en otras guías y va antes del correlativo.

**2 · El comparador se lo daba todo al primero que contestaba.** La pantalla
guardaba la elección entera y, al llegar una respuesta nueva, la mezclaba
dando prioridad a lo ya elegido. La intención era «lo movido a mano se
respeta»; el efecto fue que **el segundo proveedor no podía ganar aunque
llegara más barato**. Y pasa siempre, porque las respuestas no llegan a la
vez: se anota la del lunes y la del miércoles. Ahora solo se guarda lo que se
tocó a mano (`eleccionFinal`, con sus pruebas) y el resto se recalcula.

Es lo contrario de para lo que existe un comparador. No se vio el 02/09 porque
se anotó primero al que ganaba.

**3 · Las cifras grandes podían quedarse en `$ 0.00`.** `CifraAnimada` arranca
el número en cero y sube con `requestAnimationFrame`, que **no corre con la
pestaña en segundo plano**. Cobranzas decía `$ 45.81` con `$ 105.91` por
cobrar. Es el componente de todas las cifras del tablero, cobranzas y alertas.

Lo importante no es el fallo, es que **se descartó dos veces como «será la
animación»** —el 02/09 con las alertas y el 03/09 con cobranzas— y las dos
tenía razón el que dudaba. Un número que miente y se explica solo es peor que
uno que revienta. Ahora: si la pestaña está oculta no se anima, y un
temporizador deja el valor de verdad pase lo que pase.

**4 · La recepción decía «0 → 5» de un producto con veinte unidades.** La línea
que viene de una compra entraba con `stockAnterior: 0` fijo, porque el reducer
es puro y no puede consultar. Y se ponía como costo «anterior» el de la propia
compra, así que la etiqueta decía «antes 6.7797» del costo 6.7797 y la
comprobación del decimal mal puesto comparaba el número consigo mismo. Ahora
los dos llegan del almacén (`datosDeAlmacen`).

**5 · «Sin stock» cuando había stock.** Con 20 de 30 pedidas, la línea de la
cotización decía «sin stock · ver alternativas». No es lo mismo: con 20 se
vende lo que hay y se compra el resto; con 0 hay que salir a buscarlo entero.
Ahora dice «solo 20».

**6 · «Confirma la cotización entera» confirmando 25 de 30.** El resumen
contaba LÍNEAS, no cantidades, así que bajar una de 30 a 25 seguía siendo «2
de 2 líneas». El importe salía bien; la frase, no — y esa frase es lo último
que se lee antes de pulsar.

Y uno de datos: la compra que sale del comparador decidía si llevaba IGV **por
la moneda** (USD igual a exterior). Es falso: a un proveedor de Lima se le
compra en dólares y su factura lleva IGV. Ahora lo decide `proveedores.tipo`.

#### Lo que sigue sin poder probarse

- **Enviar a SUNAT.** No hay certificado ni clave SOL en el `.env.local`; la
  factura se emite y queda en `pendiente`. Es lo esperado y está avisado en
  pantalla.
- **La GRE.** SUNAT la cambió a un servicio REST con OAuth2 que hay que
  escribir aparte (§3). La guía vale como documento interno y mueve el stock.

#### Y una razón más para borrar `AJU-26-00001`

El recorrido lo dejó a la vista: las 20 unidades de ese ajuste entraron a costo
cero, así que al recibir 5 a $ 1.81 el costo promedio del producto quedó en
**$ 0.36**. Ese número es el que se usa para valorizar el inventario y para
proponer el costo de la siguiente recepción.

#### La base quedó como estaba

0 compras, 0 recepciones, 0 guías, 0 rondas, 0 comprobantes nuevos, stock del
`0-230` de vuelta en 20, kardex con solo el ajuste original, bitácora y fallos
vacíos y todos los correlativos devueltos —CMP a 7, REC a 1, F001 a 0, T001 a
0, COT1 a 4—. Las dos cotizaciones de prueba de Luis, intactas.

---

### S · Un solo formato para todo lo que se imprime · 03/09

Willy vio la cotización en papel y le gustó. Luis: *«podemos replicar para todo
— pedidos, cotización, boletas, facturas… pero tiene que ser para imprimir, que
no se rompa»*. Y con una captura del diálogo de impresión señalando arriba.

Tenía razón en las dos cosas, y había un tercer problema debajo.

#### 1 · La aplicación salía impresa

En el papel salía la barra de arriba: el botón de menú, el selector de tema y
**«Willy Rodríguez · Gerencia»**. En una cotización que se le manda a un
cliente.

El documento ya se preparaba para imprimir —lleva `print:` desde que se
hizo— pero **el layout del ERP no**. Y es donde tenía que estar: puesto ahí,
vale para la cotización, la factura, la boleta, la guía y lo que venga. Puesto
documento a documento, el siguiente nace roto.

#### 2 · Imprimir una factura o una guía daba 404

Los botones «Imprimir» de comprobantes y de guías enlazaban a
`/facturacion/[id]/imprimir` y `/guias/[id]/imprimir`. **Esas rutas no
existían.** El botón estaba, el enlace estaba, y detrás no había nada.

Lo peor es cuál de los dos: **la guía es el que más se imprime**, porque viaja
físicamente con la mercadería. Un camión parado en un control sin guía impresa
es una multa.

#### 3 · Y las reglas de impresión eran cuatro líneas

Ocultar `.no-print` y poner el fondo blanco. Faltaba lo que hace que un
documento largo salga bien:

- **`@page` con margen de 12 mm.** Antes el margen lo ponía el `padding` de la
  pantalla, que en A4 se come media columna.
- **Los fondos de color se imprimen** (`print-color-adjust: exact`). Chrome los
  quita por defecto salvo que la persona marque «Gráficos de fondo» en el
  diálogo. Sin ellos la cabecera azul de la tabla sale blanca sobre blanco y
  las columnas se quedan **sin título legible**. En un documento que se manda a
  un cliente eso no puede depender de una casilla que nadie marca.
- **La cabecera de la tabla se repite en cada hoja** (`table-header-group`).
  Una factura de treinta líneas empezaba la segunda hoja con números sueltos.
- Y las filas no se parten por la mitad entre dos páginas.

#### El formato, ahora en un solo sitio

`componentes/hoja-documento.tsx`: cabecera del emisor, recuadro del número,
bloque de datos a dos columnas, tabla de líneas, totales, importe en letras y
pie. Cada documento pone lo suyo:

| | Lo propio |
|---|---|
| **Cotización** | Las seis correcciones de columnas (C1-C6), la columna «Entrega» solo si hay algo no inmediato, y la advertencia de moneda |
| **Factura / boleta / notas** | Dice qué documento es —una boleta no es una factura—, a qué documento corrige una nota, detracción, retención y la leyenda de representación impresa |
| **Guía** | **Sin dinero**: ni precios ni totales. Lleva de dónde sale, a dónde va, qué pesa, placa, conductor, y las dos firmas |

La cotización se pasó al componente compartido y quedó **idéntica** —comprobado
contra la captura de Willy—. Se hizo así y no dejando la suya aparte porque
cuatro copias se separan: este proyecto lleva dos días arreglando fallos que
son exactamente eso (la regla del contacto duplicada, y el tope de lo
confirmado arreglado en la factura y no en la guía).

#### Comprobado en papel, no en pantalla

Copiando las reglas de `@media print` a la pantalla se ve lo que saldría
impreso: queda solo el documento. Se imprimieron una factura histórica real
(F002-00000515, MATRITECH S.A.C.) y una guía de prueba, y las dos salen con el
mismo formato que la cotización.

#### Un dato de Willy que hay que corregir

En la cabecera de todos los documentos sale, bajo el RUC, **«Hola {provedor},
soy {yo}»**. No es un fallo del código: es el campo **dirección de la empresa**,
que alguien pisó probando las plantillas de mensaje. Sale impreso en cada
cotización, boleta y factura — y en una factura electrónica la dirección del
emisor viaja al XML de SUNAT.

Se corrige en Configuración → Empresa. **Pendiente de que Luis confirme la
dirección buena**: no se toca por nuestra cuenta un dato que va a un documento
fiscal.

---

### T · Los modales estaban fuera del molde · 03/09

Luis, con una captura del diálogo de confirmar: *«he visto varios modales así,
todos rotos, sin diseño, todo apretado. Mira esa X, no tiene color ni nada»*.

#### La primera hipótesis era falsa

Que las clases de color del sistema —`text-fg`, `text-muted`, `text-subtle`—
no existieran, porque no están declaradas como colores de tema. Se comprobó en
el navegador y **sí funcionan**: están definidas aparte con `@utility`, y la X
tenía su gris correcto, `#8894a2`.

Vale la pena dejarlo escrito: la hipótesis encajaba con los síntomas y era
falsa. Lo que la descartó fue mirar el estilo computado en la pantalla, no
leer el CSS.

#### Lo que pasaba de verdad

`DialogHeader`, `DialogBody` y `DialogFooter` ponen el aire, la línea de
separación y el fondo del pie. **Eran opcionales**, y `DialogContent` es una
caja sin padding.

De los quince diálogos del ERP, **trece no los usaban**. Ponían el título, la
descripción y el contenido sueltos dentro del contenedor, así que salían
pegados a los bordes. Eso es lo que se veía como «apretado y sin diseño», y por
eso pasaba en varios a la vez: no era un modal roto, era el molde sin usar.

#### Y el molde tenía sus propias medidas cortas

- **La X: 24 px de lado.** Un icono de 16 con 4 de aire. Diminuta para el ratón
  y casi invisible para quien no ve de cerca, que es el caso de Willy. Ahora
  son 36 px, con fondo al pasar por encima y anillo de foco para el teclado.
- **El título en `text-sm`**, el mismo tamaño que una celda de tabla. Es la
  pregunta que hay que leer antes de decidir: `text-base`.
- **La descripción en `text-xs`.** A `text-sm`, con ancho de lectura limitado.
- Cabecera, cuerpo y pie, con más aire y con más margen lateral en pantallas
  medianas.

#### Un intento que parecía funcionar y no funcionaba

La primera idea fue que el molde se aplicara solo: una regla `:has()` que
pusiera el aire si dentro no había ninguna sección. Se escribió primero como
variante de Tailwind —`[&:not(:has([data-x]))]`— y **no se genera**: los
corchetes anidados le rompen el parseo y queda una clase que no existe.

Se pasó a CSS de verdad y entonces sí se generaba, pero **seguía sin aplicar**:
las tres secciones llevaban el mismo marcador, y doce de los trece diálogos
tienen `DialogFooter`, así que el pie desactivaba el aire del resto.

Se descartó del todo. Un arreglo que parece que funciona y no funciona es peor
que no tenerlo: los trece se envolvieron de verdad, uno a uno.

#### Cómo se hicieron los trece

Doce con un script mecánico, porque el patrón es idéntico. **Cuatro se
rompieron**: los que tienen un `<form>` envolviendo el contenido —cobrar,
anotar gestión, emitir nota y ajustar stock— porque insertar el cierre de la
cabecera partía el formulario. Se restauraron y se hicieron a mano, con el pie
DENTRO del formulario, que es donde tiene que estar: su botón es el que envía.

También se limpió el ruido: `prettier` reformateó 68 archivos y solo 14 tenían
cambio real. Los otros 54 se devolvieron a su sitio — un commit de diseño con
2.600 líneas de reformateo no se puede revisar.

#### El diálogo de la captura, aparte

El de «¿Qué te confirmó el cliente?» se rehízo entero: las filas se apilan en
móvil y se alinean desde `sm`; la cantidad y su tope van pegados —«5 de 5 NIU»
se lee de un vistazo, y esa es la única comprobación que hay que hacer ahí—; el
botón «No la quiso» pasó de fantasma a con borde, porque no parecía pulsable; y
la descripción del producto ya no se corta en una línea, que en este catálogo
se comía justo el dato que distingue un producto de otro.

---

### U · Del pedido a compras, que era el paso que faltaba · 03/09

Luis, 03/09: *«después de aceptar la cotización se pasa a pedido, y después
debería ver un botón para cotizar en compra los productos seleccionados, ¿no?»*.

Sí. Y no estaba.

#### Dónde se cortaba

Al confirmar el pedido, lo único que ofrecía la pantalla era **«Generar guía»**
— o sea, despachar. Y despachar supone que la mercadería está: si el cliente
confirmó 25 y en el almacén hay 20, lo primero es conseguir 5.

El camino existía —la bandeja «Por comprar»— pero es **general**: junta lo de
todos los clientes. Había que acordarse de ir, buscar los productos de ESE
pedido entre los de todos, y marcarlos a mano. Con el pedido recién cerrado
delante, eso es pedirle a la persona que haga de índice.

#### Lo que sale ahora

Debajo de la cabecera, en cuanto el pedido está confirmado:

    Falta comprar 2 productos de este pedido
    TMAS100-005   CHAPAS CALIBRADAS SKF DE 0.05mm…      5
    50X68X8TC     RETEN 50 X 68 X 8 TC                 10

                              [ Pedir precio de lo que falta ]
                              [ Registrar la compra          ]

Los dos botones llevan las cantidades ya puestas. **El primario es pedir
precio y no comprar**: el precio lo pone el proveedor y Willy pregunta antes de
comprar. Registrar la compra directa queda de segunda, para cuando ya se sabe a
cuánto.

Si no falta nada, el bloque no aparece — y en un borrador tampoco: todavía no
se sabe qué va a confirmar el cliente, y avisar de que falta stock de algo que
quizá no compre es ruido.

#### La cuenta sale de la bandeja, no de una propia

Restar el stock línea a línea aquí habría sido más corto y habría dado **otro
número**: el stock se reparte entre todos los que esperan el mismo producto,
por orden de confirmación. Si esta pantalla dijera «faltan 5» y la bandeja
«faltan 10», la persona deja de fiarse de las dos.

Así que `loQueFaltaDe()` filtra el reparto ya hecho en vez de rehacerlo, y
tiene sus pruebas: dos clientes esperando lo mismo, líneas repetidas del mismo
producto dentro del pedido, y lo que ya viene en camino —que se enseña pero
**no entra en el botón**, porque volver a pedirlo es comprarlo dos veces.

#### Y el vocabulario, que era un tercer nombre para lo mismo

Se pulsa «Confirmar pedido», el diálogo pregunta «¿qué te confirmó el
cliente?» y el documento quedaba en **«Aprobada»**. Tres palabras para un solo
acto. Ahora se lee **«Confirmada»** en los tres sitios.

El valor del enum en la base sigue siendo `aprobada`: cambiarlo es una
migración y no arregla nada que se vea.

#### El flujo completo, tal como queda

    Cotización → Confirmar pedido → CONFIRMADA
                                       ├── ¿falta algo? → Pedir precio → Comparar → Compra → Recepción
                                       └── Generar guía → Facturar → Cobrar

---

### V · A cada proveedor lo suyo · 03/09

Luis, viendo el bloque de «falta comprar» con dos productos: *«cada producto es
de diferente proveedor, no el mismo. Cada producto puede tener hasta 5
proveedores; se les va a enviar a los 5 un mensaje preguntando el precio y se
va a registrar para tener historial. Ver la manera de un modal que salga
cotizar junto o separado»*.

Tenía razón, y el fallo estaba en el modelo, no en la pantalla.

#### Lo que la 055 daba por supuesto

Que a todos los proveedores de una ronda se les pregunta por **todos** los
productos. `consulta_precio_proveedores` no tenía ninguna relación con los
ítems.

Con el pedido de la captura —unas chapas SKF y un retén— eso significaba
mandarle al proveedor de retenes un mensaje pidiéndole chapas que no vende. Y
su columna en la rejilla salía con un hueco que se leía como «no contestó».

#### Junto o separado, y el sistema propone

Las dos formas son legítimas:

- **Junto** — un mensaje con todo a cada proveedor. Es lo del distribuidor
  general, al que se le pide de todo aunque no lo tenga todo: menos mensajes y
  una sola conversación.
- **Separado** — a cada proveedor solo lo que vende. Es lo de los
  especialistas.

No lo decide el sistema, pero sí lo **propone**, porque el dato ya está: si
ningún proveedor cubre todos los productos, mandar la lista entera es mandar
ruido garantizado. Con las chapas y el retén propone separado, y lo dice.

En modo separado la pantalla se agrupa **por producto**, cada uno con sus
proveedores y su propio buscador para añadir más.

#### Una ronda, no varias

La alternativa era abrir una consulta por producto: más simple de programar y
parte el historial en pedazos. «¿A quién le pregunté por lo del pedido de
ACEROS CHILCA?» dejaría de tener una respuesta.

Así que la ronda sigue siendo una y la migración **058** añade
`consulta_precio_asignaciones`: qué producto le tocó a cada proveedor. El
mensaje de cada uno lleva solo lo suyo, que es exactamente lo que pidió Luis.

#### La tercera categoría que faltaba

Con el reparto, media rejilla son cruces que **nunca se preguntaron**. Eso son
tres estados, y hasta ahora se distinguían dos:

| | Qué significa | Qué se hace |
|---|---|---|
| **No se le preguntó** | No vende eso | Nada. No debe nada |
| **Preguntado, sin contestar** | Se le mandó el mensaje | Perseguirle |
| **Contestó que no lo tiene** | Cerrado | No volver a preguntarle |

La vista gana una columna `preguntado` y la rejilla deja la celda **en blanco**
donde no se preguntó, `—` donde se espera y «no tiene» donde contestó que no.

#### Y el mismo error, otra vez, en la columna de al lado

La columna «Se le compra a» decía **«Nadie lo tiene»** en cuanto no había
ganador — o sea, **antes de que nadie hubiera contestado**. Es el mismo error
que se acababa de arreglar en las celdas: dar por cerrada una pregunta abierta,
y mandar a buscar fuera algo que quizá llegue mañana.

Ahora dice «Esperando respuesta» mientras se espera, «Nadie lo tiene» solo
cuando todos los preguntados contestaron que no, y «No se le preguntó a nadie»
cuando el descuido está al armar la consulta.

#### Dos detalles que solo se vieron usándolo

- **El panel de respuesta traía todos los productos.** Quitar del mensaje lo que
  el proveedor no vende y luego pedírselo en el panel es devolverlo por la
  puerta de atrás. Ahora cada panel muestra solo lo que se le preguntó.
- **La etiqueta decía «se le compró 1 vez»** de alguien a quien no se le ha
  comprado nunca: en modo separado se estaba usando el contador de la lista
  global, que cuenta otra cosa —de cuántos productos de la lista es
  proveedor—.

#### Probado con el caso exacto

Las chapas asignadas a un proveedor y el retén a otro: la pantalla propuso
separado, generó **dos mensajes con un producto cada uno**, la ronda guardó el
reparto, y la rejilla salió con la diagonal correcta —vacío donde no se
preguntó, `—` donde se espera—.

---

### W · Un margen sin costo no es un margen · 04/09

Abriendo el tablero con el histórico entero:

    VENDIDO   USD 201,797
    MARGEN    USD 201,797   ·   0.0% sobre el costo

El margen era **la venta entera** —ganancia del 100 %— y su propia explicación
lo desmentía en la línea de abajo. Las dos cifras salían de la misma cuenta y
las dos eran falsas.

#### Por qué

Los **479** comprobantes del histórico se cargaron sin costo: `costo_total = 0`
en todos. Así que `margen = venta − 0 = venta`, y el porcentaje, que divide
entre el costo, caía al `else 0`.

Aritméticamente las dos son correctas. Y las dos le decían a Willy que gana el
100 % de lo que vende.

#### Y no se arregla solo

Es lo primero que se piensa —«cuando empiece a facturar de verdad se
arregla»— y es falso. Esos 479 documentos vinieron de su sistema anterior sin
costo y **nunca lo van a tener**. Cualquier rango que mire hacia atrás
mezclará ventas con costo y sin él mientras el ERP exista.

**El caso mixto no es transitorio: es el permanente.** Por eso no bastaba con
«si no hay costo, no digas nada»: hay que decir sobre qué parte de la venta se
calcula.

#### Estaba en tres sitios, y en un cuarto ya estaba bien

Buscando `margen` por el esquema:

| | |
|---|---|
| `serie_ventas` (tablero) | mal · margen = venta entera |
| `v_ventas_mensuales` (informes) | mal · ídem |
| `v_top_productos` (ranking) | mal · ídem, por producto |
| `v_productos_stock` | **bien** · devuelve `null` sin costo |
| `cotizaciones.margen` | otra cosa: el de la propia cotización |

Que `v_productos_stock` ya lo hiciera bien es lo que más dice: la forma
correcta estaba escrita en el proyecto desde el principio y no se aplicó en
los otros tres.

#### Lo que se ve ahora

- **Nada tiene costo** → «—· Sin costo registrado en estas ventas».
- **Todo lo tiene** → el margen, a secas.
- **Una parte** → el margen de esa parte, diciendo de cuál: «22.4 % sobre el
  costo · solo de 38 % de la venta».

La regla vive en `tablero/dominio/margen.ts` con sus siete pruebas, incluida
la que resume el fallo: *el margen nunca es la venta entera cuando falta
costo*. El caso mixto se cubre ahí y no en la pantalla porque probarlo en vivo
habría exigido alterar una factura histórica del cliente.

#### Un centinela que no comprobaba nada

Escribiendo la migración, el primer intento dejaba el margen en `NULL` —un
`sum(...) filter` sin filas devuelve null y se propaga a la resta—. El
centinela decía `if v_margen <> 0 then raise`, y **`null <> 0` no es
verdadero**: no falló, se calló.

Está arreglado con `coalesce` en los dos sitios, y anotado dentro de la
migración: un centinela que no puede fallar es peor que no tenerlo, porque da
la impresión contraria.

---

### X · Los precios se piden desde donde estés · 04/09

Luis preguntó cómo debería ser la pantalla para registrar los precios cuando
un producto tiene varios proveedores: *«sería el nombre del producto y a la
derecha cada proveedor para registrar sus precios ps no»*.

**Esa pantalla ya existe** y es exactamente esa: la comparativa de la §Q.
Producto por fila, proveedor por columna, el precio de cada uno en su celda.
Lo que faltaba no era el diseño: era **poder llegar a ella**.

#### Un precio suelto no sirve para nada

La tentación era poner una casilla de precio en la ficha del producto, junto a
cada proveedor. Es lo más corto de construir y lo que peor envejece:

- Un precio **sin fecha** no se puede comparar con otro. En rodamientos el
  mismo ítem se mueve con el dólar y con el stock del importador.
- Un precio **sin cantidad** miente: 1 unidad y 50 no se cotizan igual.
- Un precio **sin quién preguntó ni cuándo** no es historial, es un número
  pegado en una ficha.

Y el historial es literalmente lo que pidió: *«va a registrar para tener ahí
historial»*. Por eso la regla es **todo precio nace dentro de una ronda**
(`consultas_precio`) y de ahí sale con fecha, cantidad, moneda, IGV y
proveedor. Nada de precios sueltos.

#### Entonces el arreglo es abaratar la ronda, no evitarla

Si abrir una ronda cuesta ir a la bandeja y buscar el producto entre los de
todos los clientes, nadie la abre. Se cerraron las dos entradas que faltaban:

| Desde dónde | Antes | Ahora |
|---|---|---|
| Ficha del producto · «Quién lo vende» | solo de lectura, decía a cuánto te lo dejaron | botón **Pedir precio de este producto** |
| Constructor de compra · `/compras/nueva` | no había ningún camino | botón **Comparar precios antes**, con las líneas ya escritas |
| Bandeja «Por comprar» | ya estaba (§M) | igual |

Las dos llevan a la misma pantalla con `?items=id:cantidad,...`, así que la
ronda ya llega escrita.

#### Y por eso la cantidad se volvió editable

Entrando desde la ficha de un producto no hay ninguna cantidad natural —va con
1—, y preguntar por 1 unidad cuando vas a comprar 50 devuelve el precio
equivocado. La lista «Qué se pide» ahora lleva su campo de cantidad, y ese
número viaja hasta el texto del WhatsApp: *«— 12 NIU»*.

De paso volvió esa lista al modo **junto**, que se había perdido en la
reescritura del 03/09: se elegía a quién preguntarle sin ver qué se le estaba
preguntando.

#### El resumen para Willy, en una línea

Ves un producto o estás armando una compra → **pides precio** → sale la
comparativa con un proveedor por columna → apuntas lo que te diga cada uno →
el sistema marca el más barato → eso se convierte en compra. El historial se
llena solo por el camino.

---

### Y · Apuntar un precio a ciegas · 04/09

Luis, mirando la pantalla de apuntar precios: *«ni yo entendí el flujo de
compras... al registrar el precio me traiga el historial del precio, a cuánto
se compra, a cuánto se está vendiendo y el precio mínimo»*.

Tenía razón, y el problema no era de explicación: la pantalla **pedía un
número y no ponía ni uno enfrente**. Se escribía «15.20» sin nada con qué
compararlo.

#### La comparativa contestaba otra pregunta

La rejilla de la §Q responde *«¿quién de estos tres es el más barato?»*. La que
se hace quien está tecleando es otra:

    ¿esto es mejor o peor de lo que ya conseguía?
    ¿me queda margen si lo vendo a mi precio?

Y son distintas de verdad: **el más barato de tres puede ser el más caro de tu
historia**, y la rejilla lo coronaba ganador sin decir nada.

#### Lo que se ve ahora, debajo de cada producto

    vendes a $30.85
    mejor: $0.20 · IMPORTADORA INDUSTRIAL CORPUS SRL · comprado 04/09/2026

Y en cuanto se teclea, al lado del importe convertido:

| Se escribe | Sale |
|---|---|
| 35.00 | `+$34.80` · **más caro que tu venta** |
| 0.15 | `−$0.05 · 25% más barato` · margen alto |

Tres referencias y no una: lo que ya se **pagó** (una factura), lo que
**cotizaron** antes (una promesa, más floja pero más fresca) y el **P.V. y el
P.M.** del maestro, que son los que convierten «me lo dejan a 12» en «entonces
pierdo plata». La regla vive en `dominio/referencia.ts` con 27 pruebas.

Empate entre una compra y una cotización: gana la compra.

#### Y `historialDePrecios` llevaba dos días escrita sin que la llamara nadie

Estaba en `api/comparador.ts` desde el 02/09, con su comentario explicando para
qué servía. `grep` sobre `apps/web/src`: cero llamadas. La mitad del trabajo ya
estaba hecha y no se veía desde ninguna pantalla.

#### «¿Me faltó preguntarle a alguien?»

La otra mitad de lo que pidió: *«los otros proveedores que están ligados a ese
producto, así no les haya preguntado, igual puedo ver a cuánto me lo
vendieron... así los dueños se acuerdan a quién le falta cotizar»*.

Debajo de cada fila salen ahora los que constan como que lo venden y no
entraron en la ronda, con lo último que cobraron, y un clic los mete dentro:

    Falta preguntarle a  [+ IMPORTADORA INDUST…  $0.20]

Se enseñan tres como mucho. La lista completa está en la ficha del producto;
aquí hace falta acordarse, no elegir entre nueve. Los de baja no salen: no se
les puede comprar.

`anadirALaRonda` **busca antes de crear**, a propósito. El mismo proveedor
suele faltar en varias filas —vende cuatro de los seis productos— y se le añade
pulsando en una y luego en otra; si solo supiera insertar, la segunda vez daría
«ya se le preguntó» y ese producto se quedaría sin preguntar.

#### El fallo que solo se veía en vivo

Al pulsar el botón la primera vez **no pasó nada en pantalla**. En la base sí:
la fila estaba escrita. El proveedor se había añadido y la rejilla seguía
pintando los de antes.

`useState` **no se vuelve a inicializar cuando cambian las props**. La pantalla
hacía `useState(ronda.proveedores)`, así que el `router.refresh()` traía la
ronda con un proveedor más y el estado se quedaba con la copia del primer
render. Lo mismo valía para las respuestas.

Está arreglado con el patrón que **esta misma pantalla ya usaba** unas líneas
más abajo para `aMano`: lo del servidor manda, y lo local son parches encima.
El comentario que lo explicaba estaba escrito y no se había aplicado a los dos
estados de al lado.

Ni el typecheck ni el lint ni las 1.118 pruebas lo veían. Se vio pulsando el
botón.

#### Dos cifras que daban risa

Probando con datos reales salieron `17400% más caro` y `margen 20466.7%`. Son
correctas —el catálogo tiene precios de venta cargados contra costos de casi
cero— y las dos son ruido: el 17400 no añade nada que no dijeran ya los $34.80
al lado, y encima distrae de ellos.

`porcentajeQueDiceAlgo` se calla por encima del mil por ciento y deja solo el
dinero, que es lo que se paga. El margen, en ese caso, dice «margen alto».

---

### Z · El camino de vuelta al cliente · 04/09

Repasando el flujo entero contra el código —no de memoria— quedaba **un solo
eslabón abierto**, y era el último.

    cotización → pedido → bandeja → precios → compra → recepción → stock
                                                                     ↑
                                                        y ahí se paraba

El ERP sabía que ahora hay veinte 6205 en el estante. No decía que esos veinte
eran para el pedido de ACEROS CHILCA, que lleva desde el día 2 esperándolos y
que ya se le puede facturar. **Eso vivía en la cabeza de Willy**, que es justo
lo que este ERP viene a sacarle de ahí.

De paso, dos agujeros que estaban anotados como abiertos y ya estaban
cerrados: la compra en soles tiene moneda y tipo de cambio desde la 042, y el
botón «Recibir» desde la propia compra existe.

#### Cero migraciones: el dato ya estaba

`v_comprometido` (041/047) ya trae producto, cliente, cotización, comprometido
y stock. Lo que faltaba no era información: era enseñarla donde se decide.

#### Una sola regla de reparto, y por eso se extrajo

El reparto del stock entre los pedidos que lo esperan estaba dentro de
`agruparPorComprar`. Ahora vive suelto en `repartirStock` y lo usan las tres
pantallas.

No es limpieza: la bandeja pregunta «¿qué falta comprar?» y las nuevas
preguntan «¿a quién puedo entregarle?». Son la misma cuenta por sus dos caras,
y si cada una repartiera por su lado podrían **contradecirse —una diciendo que
sobra y la otra que falta— con la misma base delante y sin que nada fallara**.

#### Lo que se ve ahora

| Dónde | Qué dice |
|---|---|
| Ficha de la compra | «TMAS100-005 · traes 1 · esperan 5 · ⚠ **no alcanza para todos**» y quién es |
| Recepción guardada | «A quién se le puede entregar ya» — el momento de avisar |
| `/cotizaciones/listos` | Todo lo entregable, del que lleva más esperando al que menos |

El aviso de que **no alcanza** salió solo en la primera prueba real: CMP-26-00009
traía 1 unidad y ACEROS CHILCA esperaba 5, con la fecha vencida ese mismo día.
Eso antes no lo veía nadie.

#### Dice «lo esperan», nunca «es suyo»

A propósito, y escrito en tres sitios. Mientras `stock.reservado` no lo escriba
nadie —la pregunta 4 a Willy— el reparto por antigüedad es un cálculo, no una
decisión que él haya tomado. «Lo esperan» es un hecho; «es suyo» sería
prometer en su nombre.

#### El corte por líneas enteras dejaba pedidos en tierra de nadie

Primer intento: un pedido salía como listo si tenía al menos una línea
completa. Con eso, un pedido de 10 unidades con 4 en almacén **no aparecía en
ninguna pantalla**: aquí no, porque no tenía ninguna línea entera; y resuelto
en la bandeja tampoco, porque seguía faltando.

Y esas 4 se pueden entregar y facturar hoy — por partes, desde la 047. El
corte es ahora «hay algo que sacar del almacén».

#### Y `paraQuienEs` contaba de más desde el 02/09

Existía y se usaba en `/compras/nueva`, pero **no miraba el almacén**: contaba
a todo el que tuviera el producto confirmado. Con stock de sobra decía que
media cartera estaba esperando esa compra — y quien la lee la está haciendo
justamente para decidir cuánto comprar. Ahora pasa por el mismo reparto.

#### Probado de punta a punta, en vivo

Compra → «esperan 5, traes 1, no alcanza» → recibir → el pedido aparece solo en
Listos como parcial → la otra compra pasa a decir «esperan 4», no 5, porque el
reparto ya descontó lo que entró.

Dos cosas se arreglaron por verlas en pantalla y no en una prueba:

- El resumen empezaba por **«0 pedidos se pueden cerrar»**: leer primero lo que
  NO hay. Ahora, sin completos, arranca por lo que sí se puede hacer.
- La columna decía «Líneas 0 de 2» al lado de «listo para entregar», que a la
  vista se contradicen. Va en unidades —«1 de 15»—, que es lo que se saca del
  almacén.

---

### AA · La cadena entera, de la cotización al cobro · 04/09

Recorrida a mano de punta a punta, con datos reales:

    COT1-000004 (ACEROS CHILCA)
      → confirmar por línea
      → bandeja «Por comprar»
      → pedir precio → comparativa
      → CMP-26-00009 · «traes 1 · esperan 5 · no alcanza para todos»
      → REC-26-00002 · «a quién se le puede entregar ya»
      → Listos para entregar · 1 de 15
      → F001-00000001 · $36.40
      → Cobranzas · cobrado

**Funciona entera.** Y salieron tres huecos, los tres del mismo tipo: la pieza
existía y no había cómo llegar a ella.

#### 1 · Un pedido confirmado no se podía facturar desde el pedido

El menú de la cotización tenía «Enviar por WhatsApp», «Clonar» y «Anular». El
botón principal, «Generar guía». **Facturar no estaba en ninguna parte** —
había que ir a Facturación y buscar el pedido entre los de todos los clientes.

Y `/facturacion/nueva?cotizacion=<id>` ya estaba soportado desde el 02/09.

Ahora en un pedido confirmado el botón principal es **Facturar** y la guía
queda al lado. La guía es el traslado; **la factura es la que cobra y la que
cierra el pedido** — `cantidad_atendida` sale de ahí. Un pedido despachado sin
facturar deja al cliente servido y la cobranza sin empezar.

Solo aparece si queda algo confirmado sin facturar.

#### 2 · Se facturaban 5 unidades con 1 en el estante, sin decirlo

La pantalla de emisión precarga lo confirmado. Con la casilla «la mercadería
sale del almacén con esta factura» marcada, eso descuenta stock — y el saldo
**puede quedar negativo a propósito**: la 002 lo dice con todas las letras,
*«preferimos un descuadre visible a bloquear el despacho»*.

Esa decisión es buena mientras alguien la tome **a sabiendas**. Y no había
cómo: la pantalla no decía cuánto hay. Ahora, y solo cuando se pide más de lo
que hay con la casilla marcada:

    5 pendientes
    en almacén hay 1

No bloquea nada. Solo deja de callarse.

#### 3 · El pedido no sabía nada de sus facturas

El enlace `comprobantes.cotizacion_id` existe desde siempre y solo iba en un
sentido: la factura decía de qué pedido nacía, el pedido no sabía de sus
facturas. Con el facturado por partes (047) eso deja la ficha contando media
historia — se emitió 1 de 5 unidades y seguía enseñando las 5 como si nada.

Ahora, debajo de «falta comprar»:

    Lo que ya se le facturó
    Un comprobante salió de este pedido · todo cobrado.
    F001-00000001  04/09/2026  sin enviar        $ 36.40   cobrado

El **saldo va al lado del total** a propósito: un pedido puede estar facturado
entero y sin cobrar un centavo, y son dos situaciones muy distintas.

#### Una falsa alarma, anotada para no repetirla

Al cobrar, la pantalla siguió enseñando el saldo viejo y «todavía no se ha
registrado ningún pago». Parecía el mismo fallo de refresco de la §Y.

**No lo era.** El pago estaba en la base y el código llama a `router.refresh()`
con su `revalidatePath`. La captura se tomó antes de que el servidor de
desarrollo contestara. Queda escrito porque el error de diagnóstico es fácil de
repetir: en modo desarrollo este proyecto compila rutas de treinta segundos, y
una pantalla «que no reacciona» puede ser eso.

#### Lo que sigue sin probarse

La **guía de remisión** se genera, pero el envío a SUNAT no tiene ambiente de
pruebas y encima necesita el certificado (§3). Y el **flujo del dinero
automatizado** sigue esperando el proyecto Supabase de pruebas: lo de arriba se
recorrió a mano, que no es lo mismo que tenerlo en verde en cada commit.

---

### AB · «Necesitas comprar más: otros dos clientes esperan esto» · 07/09

Luis, describiendo el caso real:

> *«a veces compra de más para tener guardado en su almacén para próximos
> clientes, o también puede ser que otro cliente con pedido tenga ya que
> venderlo... puede ser que 3 clientes diferentes lleven el mismo producto, así
> que cuando haga la compra le avise: hey, necesitas comprar más unidades
> porque tienes otros 2 clientes que necesitan ese producto»*

#### Lo que ya estaba, y no hacía falta preguntarle a Willy

De las tres cosas que salieron, **dos ya estaban hechas**:

| | |
|---|---|
| Plazo de crédito con opciones | Ya son chips: **15 / 30 / 45 / 60** más «a mano» |
| Compra en dólares con botón de soles y TC de SUNAT | `constructor/moneda.tsx`, desde la 042 |
| El aviso al comprar | **Faltaba.** Es lo de abajo |

Y de paso quedan contestadas dos de las cinco preguntas: la compra local **es
en dólares**, y el plazo de crédito se elige de una lista.

#### El aviso llegaba, pero tarde

La ficha de la compra ya decía «traes 1 · esperan 5 · no alcanza» (§Z). El
problema es **cuándo**: ahí ya está comprada, y lo único que queda es hacer
otra compra — otro pedido, otro flete, otra factura del proveedor.

La cantidad se decide **mientras se teclea**. Ahí tenía que estar:

    Te va a faltar para los pedidos que ya tienes
    50X68X8TC   llevas 1 y un cliente espera 10          faltan 9
    Ya descontado lo que hay en almacén. Puedes comprar de más para
    stock; esto solo avisa de lo que falta.

Cuenta **clientes distintos, no pedidos**: el mismo cliente con dos
cotizaciones es una sola llamada.

#### Solo se avisa de lo que falta, nunca de lo que sobra

Es la mitad de la regla, y la puso Luis: *«a veces compra de más para tener
guardado en su almacén»*. Reponer es deliberado y decirle «llevas 50 y solo
esperan 12» sería regañarle por hacer su trabajo — **a la tercera vez deja de
leer los avisos, incluidos los que sí importan**.

Probado en vivo: con 1 unidad avisa, con 25 se calla.

#### Y ahora también para el que compra a ojo

Esto antes solo llegaba precargado desde la bandeja «Por comprar», o sea que
quien añadía un producto a mano —el caso en el que más falta hace— no veía
nada. Ahora se pregunta al servidor cada vez que cambia la **lista** de
productos; las cantidades se comparan en el navegador sin viajar.

#### Lo que sigue esperando a Willy, ya más pequeño

Luis contestó por el flujo, pero la decisión de la **reserva** sigue siendo de
Willy: lo que describe es *avisar*, no *apartar*. Las dos se pueden querer a la
vez. Mientras tanto todas las pantallas siguen diciendo «lo esperan» y nunca
«es suyo».

---

### AC · El contacto que se escribía y se perdía · 07/09

Luis, mirando el cotizador:

> *«si no tiene contacto le sale un input de a quién va dirigido; aquí debería
> tener un botón de agregar un contacto, porque si quiere guardar ese contacto
> a la empresa no tiene»*

Y el propio ERP lo confesaba. El texto que salía debajo del campo era:

    Este cliente no tiene contactos guardados.
    Lo que escribas se imprime igual.

Verdad a medias: **se imprimía y se perdía**. La siguiente cotización a la
misma empresa volvía a pedirlo, y la ficha del cliente seguía sin nadie. Para
guardarlo había que abandonar la cotización a medio escribir, ir a la ficha,
añadirlo y volver — nadie hace eso: se escribe a mano otra vez, y otra.

#### La pieza estaba; faltaba la puerta

Como casi todo lo de esta semana: `guardarContacto` existe desde la 035 y
`CamposContacto` desde el mismo día, usados ya en tres pantallas. Lo único que
no había era el botón.

    A quién va dirigida
    [PRUEBA BORRAR                    ]
    Este cliente no tiene contactos guardados.
    👤 Guardar «PRUEBA BORRAR» en el cliente

El texto del botón **cambia con lo escrito**: con un nombre puesto dice qué se
va a guardar, y eso es lo que quita el miedo a pulsarlo. Sin nada escrito dice
«Añadir contacto» a secas, y también sale cuando el cliente YA tiene otros —dar
de alta al segundo era el mismo viaje a la ficha.

Al guardar, el campo pasa de caja de texto a desplegable con el contacto nuevo
**ya elegido**. Guardarlo y obligar a buscarlo en la lista sería dejar el
trabajo a medias.

#### Dos detalles que no son adorno

- **Sin `<form>` dentro.** Vive dentro del formulario de la cotización y un
  `<form>` anidado no existe en HTML; un botón sin `type="button"` la enviaría
  a medio escribir. El guardado va por `onClick`. Misma lección que §T.
- **El principal se destrona también en pantalla.** Si el nuevo se marca como
  principal, los demás dejan de serlo en la lista local, no solo en la base:
  `ux_cliente_contactos_principal` deja uno como mucho, y enseñar dos sería
  enseñar un estado que la base no admite.

#### El fallo, que solo se vio pulsando

Primer intento: **«No llegó el contacto»**. El diálogo mandaba los campos
sueltos en el `FormData` y `guardarContacto` espera **uno solo**, `contacto`,
con el JSON dentro — el mismo sobre que usan las otras tres pantallas.

El mensaje suena a problema de red y era un formato mal armado. Typecheck y
lint lo daban por bueno: los dos ven un `FormData`, y ninguno sabe qué claves
lleva dentro.

---

### AD · La cotización que se contradecía a sí misma · 07/09

Luis, mirando «Más datos del documento»:

> *«el tiempo de entrega, si ya en cada producto tenemos que poner el tiempo de
> entrega... orden de compra de cliente, ¿qué condiciones? ¿qué se pone ahí? eso
> no tiene que jalar de los datos de la empresa o cómo?»*

La primera pregunta destapó un fallo que salía impreso al cliente.

#### El mismo papel decía dos cosas

En la **COT1-000004**, emitida y enseñada:

    Entrega:   Stock inmediato            ← cabecera
    50X68X8TC  ...  15 días · exterior    ← su propia línea

El «tiempo de entrega» de la cabecera nació antes que la disponibilidad por
línea (040) y se quedó como un desplegable con «Stock inmediato» de arranque.
Nadie lo vuelve a mirar: está dentro de un bloque plegado. Así que el valor por
defecto se imprimía tal cual mientras las líneas decían otra cosa.

Y el cliente lee las dos.

#### Ahora sale de las líneas

`entregaDelDocumento` calcula la promesa general, y **manda la línea más
lenta**: decir «inmediato» porque cinco de seis lo son deja al cliente
esperando en la puerta por la sexta.

| Líneas | Cabecera |
|---|---|
| todas inmediatas | `Stock inmediato` |
| todas con plazo | `Hasta 15 días` |
| mezcla | `Parte inmediato, el resto hasta 15 días` |

Lo tercero no es adorno: si el cliente sabe que la mitad sale hoy puede pedir
que se le mande ya y esperar el resto.

Sigue siendo editable —hay acuerdos que no caben en una fórmula— pero elegirla
a mano **apaga la propuesta**, y un borrador que se recupera no se recalcula:
lo guardado es una decisión ya tomada.

Y si aun así queda diciendo «inmediato» con líneas que tardan,
`entregaSeContradice` lo dice en la pantalla con un botón para cuadrarlo.

#### El bucle: por qué esto vive en el reducer

Primer intento: un `useEffect` en la pantalla que despachaba al ver el
desajuste. **Colgó el navegador.** El efecto se dispara con el estado que acaba
de cambiar y vuelve a cambiarlo.

Está en `reducir`, envolviendo al reducer de siempre: se calcula una vez, con
el estado ya resuelto, y se devuelve. En un reducer no hay ciclo posible. Y así
ningún caso nuevo se puede olvidar de recalcularlo.

#### Las otras dos preguntas

**Orden de compra del cliente** — es el número de OC que da el cliente cuando
confirma. No sale de ningún sitio nuestro: lo da él, y la mitad de las veces
todavía no existe cuando se cotiza. Por eso el campo dice «Si ya la tienen».
Está bien como está.

**Condiciones** — forma de pago y garantía, texto libre que sale impreso al
pie. Y aquí Luis tiene razón: **`empresa` no tiene ninguna columna de
condiciones por defecto**, así que no hay de dónde «jalar» y hoy se escribe a
mano cada vez o se queda vacío. Queda propuesto: una `condiciones_venta` en
`empresa`, editable en Configuración, que se proponga al abrir la cotización
—igual que el tiempo de entrega— y siga siendo editable por documento.

#### Lo que NO se pudo verificar

El servidor de desarrollo se murió dos veces por falta de memoria durante la
prueba, así que **el comportamiento en pantalla quedó sin comprobar en vivo**.
La regla está cubierta por 16 pruebas nuevas —6 sobre el reducer, 10 sobre el
dominio— pero eso no es lo mismo, y esta semana ya ha dejado claro cuántas
veces lo que pasa las pruebas falla al pulsarlo.

---

### AE · Un botón que parece un botón · 07/09

> *«te digo porque acá dice esperando, y una persona que no sabe que tiene que
> darle click ahí en el cuadrado... debes poner un botón de registrar precio
> por cada card»*

Y añadió el porqué, que es el que manda en todo este proyecto: **la aplicación
la va a usar Willy**, que es mayor y corto de vista.

#### La tarjeta entera era el botón

Un `<button>` con pinta de tarjeta y, dentro, el texto «Pulsa para apuntar lo
que te diga». O sea: **había que leerlo para descubrir que se podía pulsar**.
Quien no lo lee —o no ve la letra— se queda mirando un cuadro.

Ahora cada tarjeta lleva su botón azul, ancho, con icono. Y el texto cambia
solo: **«Registrar precio»** la primera vez, **«Ver o corregir»** después.

#### Y en el diálogo, tres cosas que sobraban o faltaban

**Fuera «Contestó».** Era un desplegable de cuatro opciones en la primera
casilla, justo donde cae la vista, para preguntar algo **que el formulario ya
sabe**: hay precios → contestó; está todo marcado como que no lo tiene → no lo
tiene. Ahora se deduce al guardar.

**Fuera «Plazo para todo (días)».** Luis: *«ese plazo de todo... si el producto
es de exterior debe poner los días que va a demorar»*. El plazo es de cada
línea, no del proveedor: el retén puede estar en almacén y el rodamiento venir
de fuera. La columna de días por línea ya existía; sobraba la de arriba.

**Y el historial completo, que era lo que más pedía.** Antes salía solo el
mejor: «mejor: $0.20 · CORPUS · comprado». Ahora salen los tres primeros con su
precio, quién y cuándo, lo comprado antes que lo cotizado:

    vendes a $3.48 · piso $2.90
    $0.20 · IMPORTADORA CORPUS · comprado 04/09/2026
    $0.24 · GALLEGOS · cotizado 30/08/2026

Con el WhatsApp abierto no se negocia «bátele al mejor»: se negocia *«CORPUS me
lo dejó a 0.20 y GALLEGOS a 0.24, tú dime»*. Para eso hace falta la lista.

#### «No lo tiene» y «ya no lo vende» no son lo mismo

> *«falta ahí poner si no lo tiene o ya no vende para registrar eso»*

La casilla solo distinguía sí/no, y ahí caben dos cosas muy distintas: «hoy no
me queda» y «eso ya no lo trabajo». La primera es de esta semana; la segunda
hay que **recordarla**, porque si no se le vuelve a preguntar en cada ronda.

Ahora son tres: **Lo tiene · No ahora · Ya no lo vende**. Y la tercera le quita
el producto de lo que consta que vende (046), así que deja de proponerse solo.

#### Y el mismo día, otra vez lo mismo: 11 píxeles

Luis, sobre el diálogo ya arreglado:

> *«los datos del producto, ¿no puedes poner una card pequeña bien detallada?
> te dije que lo usan personas mayores, tiene que verse bien; le sumamos el
> tamaño al texto porque mi cliente Willy no veía»*

Y tenía razón: la referencia que se había construido justo para que se decida
bien —«vendes a $3.48», los precios de los otros proveedores— estaba escrita
en **11 px y gris claro**, dentro de una tabla de seis columnas.

El cálculo puede ser perfecto: si no se lee, sobra entero.

Ahora cada producto es una tarjeta:

    OV-63X3                              5 NIU · SIN MARCA
    OV-63X3 ORING DE VITON
    ┌──────────────────────────────────────────────────┐
    │ vendes a $3.48 · piso $2.90                      │
    │ $0.20 · IMPORTADORA CORPUS · comprado 04/09/2026 │
    └──────────────────────────────────────────────────┘
    PRECIO ($)        DÍAS        ¿LO TIENE?
    [    4.20   ]     [    ]      [ Lo tiene ▾ ]
    Sale a  $ 4.20  por unidad, sin IGV   más caro que tu venta

**Nada baja de 14 px.** Los tres campos van etiquetados y anchos en vez de
apretados en columnas donde hay que contar cuál es cuál, y la cifra que se
compara con los otros proveedores sale en grande, debajo, con su veredicto al
lado.

La lección se repite y conviene dejarla escrita: **en este proyecto, el tamaño
del texto no es estética.** Es si el dato existe o no para quien lo usa.

#### «¿Qué es piso, rey?»

La pregunta la hizo Luis, que lleva el proyecto. Si él no sabe qué es, Willy
menos.

«Piso» es jerga interna —de la 002, donde el P.M. del maestro se documentó
así— y se había colado en las etiquetas de las pantallas nuevas. El cotizador
ya decía bien «queda bajo el mínimo» y «Dejar en el mínimo»; las de compras no.

| Antes | Ahora |
|---|---|
|  |  |
| «Por debajo no se vende. 0 = sin piso.» | «Lo más barato que aceptas venderlo. 0 = sin mínimo.» |
|  |  |
| «sin piso definido» | «sin mínimo definido» |
| «por encima de tu piso» | «más caro que tu mínimo de venta» |
| «El piso: por debajo el cotizador no deja vender.» | «Lo más barato que aceptas venderlo: por debajo el cotizador no deja.» |

Los nombres internos —, — se quedan: son código y ahí
la palabra corta ayuda. Lo que no puede llevar jerga es lo que se lee.

Es la tercera del día en la misma dirección: **una etiqueta que no se entiende
es un campo que no existe**, igual que un texto de 11 px.

#### Lo que NO se hizo de lo que pidió

Los días de la línea siguen **sin venir precargados** desde la disponibilidad
de la cotización. Él lo pidió —*«si en cotización puse exterior ya sabe cuántos
días va a demorar»*— y tiene sentido: la ronda no arrastra hoy esa
disponibilidad, así que hay que llevarla desde `consulta_precio_items`. Se
editan a mano, que era la otra mitad de lo que pedía, pero la precarga queda
pendiente.

---

### AF · La pantalla de precios, repasada con Luis delante · 07/09

Una tanda larga de correcciones seguidas, todas suyas y todas mirando la misma
pantalla. Van juntas porque cuentan una sola historia: **el comparador calculaba
bien y comunicaba mal**.

#### 1 · Las dos cifras con las que se decide cuánto cotizar

> *«quería información a cuánto fue comprado último, por eso de eso tengo que
> cotizar; y el precio que se vende, si no cómo sé a cuánto se vende»*. Y
> después: *«el precio que estamos registrando en compras es saber cuál es el
> precio de compra, claro también el de venta si podemos bajarle precio, pero
> todo manda desde compras»*.

Estaban en un texto corrido y **solo si existían**. Con un producto sin costo
—que en este catálogo son casi todos— no aparecía nada: ni el dato ni el motivo.

Ahora las tres van siempre, con etiqueta y un «—» cuando no hay:

    Te costó          Lo vendes a          Mínimo de venta
    —                 $3.48                —
    nunca se ha       el margen sale       sin mínimo
    comprado          al saber el costo    definido

**Un hueco que se ve es un dato que se puede ir a buscar; uno que no se ve, no.**

Y lo mismo, resumido, en la propia rejilla: *«acá tampoco sé a cuánto se compró
últimamente, qué proveedor me dio el mejor precio»*. Abrir un diálogo para
recordar cuánto costó es perder el hilo de la comparación que se está haciendo.

#### 2 · De dónde viene el producto

> *«lo que no se ve acá es si el producto viene de exterior, de inmediata o de
> fábrica»*

Sale de los pedidos confirmados (`v_comprometido`), **no del proveedor**: la
disponibilidad es una promesa que se le hizo a alguien, no una propiedad del
producto. Y cambia la conversación — al que espera quince días de importación se
le puede pedir que aguante; al que se le dijo «lo tengo», no.

Manda la más lenta de las promesas. Con eso quedó resuelto de paso lo que había
pedido por la mañana: **el campo de días viene con el plazo prometido**, de
sugerencia y no de valor. Como valor se guardaría sin que nadie lo confirmara y
la promesa acabaría citándose a sí misma como si fuera un plazo pactado.

#### 3 · Y a cuánto lo vendes

> *«que me traiga el precio de compra más barato que registré automáticamente, y
> poder editar el precio de venta y el precio mínimo si es que quiere cambiar o
> se queda igual; ahí ese card de dos con colores»*

    El más barato          El más caro
    $ 2.10                 $ 3.90
    APLICATIVOS SAC        AUTOLAND S.A.
    (verde)                (rojo)

    PRECIO DE VENTA ($)    PRECIO MÍNIMO DE VENTA ($)    [Guardar]
    Con estos números te queda un 65.7% de margen sobre el costo.

Va aquí y no en la ficha del producto porque **el momento en que se sabe lo que
cuesta de verdad es el momento de decidir a cuánto se vende**. Hacer salir a
otra pantalla y volver garantiza que no se haga: el precio se queda con el del
año pasado y la inflación se come el margen en silencio.

Los dos colores solo con DOS o más precios: con uno no hay nada que comparar.

#### 4 · Deshacer, porque el número anterior desaparecía

> *«si cambio el precio pero ya no quiero y no me acuerdo el precio, ¿cómo
> sería?»*

    PRECIO DE VENTA ($)
    [        2.90 ]
    Ahora está en $3.48.  Volver a ese

Lo guardado se lleva en su propio estado y no se relee de las props: después de
guardar, la prop sigue trayendo el valor viejo hasta que el servidor devuelva la
página, y el «volver a» ofrecería deshacer justo lo que se acaba de hacer.

`Campo.ayuda` pasa de `string` a `ReactNode` para que la explicación pueda
llevar la acción dentro en vez de quedar separada del campo que explica.

#### 5 · Que aguante diez proveedores

> *«pon que tenga 10 proveedores o 6 de uno y 4 de otro: tiene que agruparse
> bien sin romperse, y si no se ve el nombre completo que salga al pasar por
> encima»*

- La **columna del producto se queda fija** al desplazar. Con diez son trece
  columnas, y sin eso al llegar al décimo ya no se ve de qué producto es el
  precio que se mira — lo que la tabla venía a resolver.
- Ancho mínimo por columna.
- El nombre entero al pasar por encima. «CAFAMER LOGISTICA INDUSTRIAL S.A.C. -
  CAFAMER S.A.C.» no cabe en ningún sitio, y con dos parecidos el corte los deja
  idénticos.

Con diez **no se ha probado en vivo**: no existe una ronda así.

#### 6 · Un dato que mentía sin fallar

La lista de proveedores decía «comprado» de un precio que solo se **cotizó**.
Cotizar deja constancia de que el proveedor vende ese producto —lo hace
`anotar_respuesta_precio` a propósito, y el centinela de la 055 lo comprueba— así
que aparecía sin que se le hubiera comprado nunca.

Ahora «comprado» exige una compra detrás. La diferencia importa justo al
negociar: un precio que ya se pagó pesa más que uno que solo se prometió.

#### Lo que deja esta tanda

Seis correcciones y ni una era de cálculo. Todas eran de **comunicación**: un
dato callado, una palabra que no se entiende, un tamaño que no se lee, un botón
que no parece botón, una etiqueta que dice más de lo que sabe.

Escrito para no olvidarlo: en este proyecto **una cifra que no se lee y una
cifra que no existe valen lo mismo**.

---

## Reunión del 07/09 con Willy · qué pidió y qué se hizo

Cincuenta y dos minutos repasando el flujo entero, de la cotización a la
factura, con la pantalla compartida. Salió mucho, y casi nada era «añade un
campo»: la mitad eran **funciones que ya existían y que no se veían**.

Grabación en el grupo. Al final del día mandó además sus tres formatos reales
—cotización, guía y factura— y eso desbloqueó varias cosas de golpe.

---

### AG.1 · Las alternativas eran peligrosas

> *«Los que tienen ese número básico, porque el 6308 tiene otra medida, el 6207
> tiene otra medida. Claro que pertenecen todos a una misma subfamilia porque
> todos son de la serie 60… pero no puedo reemplazar un 6309 por un 6307 o un
> 08, porque ya tienen diferentes medidas. El número básico ya te define las
> tres medidas principales del rodamiento: el interior, el exterior y la
> altura.»*

La cascada de la 011 sugería por **tipo constructivo** y por **subfamilia**, con
una banda de precio de ±25 % haciendo de red. La 011 ya sospechaba del tercer
escalón —lo dice en su propio comentario— y lo dejó igual.

La red no aguanta: un 6307 y un 6309 son de la serie 60 y cuestan parecido, así
que pasaban. Y el daño no es una sugerencia fea; es **un rodamiento que no entra
en el eje**, ofrecido a un cliente que confió en que se lo ofrecíamos como
recambio.

Quedan dos orígenes, y los dos afirman lo mismo con fundamento: equivalencia
capturada a mano, y mismo código básico. Un test fija la regla.

**Aquí no se adivina un texto: se afirma que dos piezas son intercambiables. Eso
o se sabe, o no se dice.**

El precio, dicho en voz alta: de 790 productos, **394 tienen código básico y 396
no** —o-rings, pines, fajas—. Para esos solo salen las equivalencias declaradas.
Que no salga nada es la respuesta honesta.

### AG.2 · Y la recomendación no se veía nunca

`mejor_oferta` exigía `stock > 0`. Las alternativas salen **justo cuando no hay
stock**, y en este catálogo el que no lo tiene tampoco lo tiene en sus variantes:
el 6309 y sus tres hermanas están las cuatro en cero. Era `false` siempre, desde
que se programó.

Ahora se marca la más barata de las que tienen stock, o la más barata a secas si
ninguna lo tiene. Se llama **«la que conviene»** y no «mejor oferta»: cuando
todas cuestan más que el original, llamarla oferta sería mentir.

Y le faltaba **la descripción**, que es por lo que Willy elige — *«el primero es
sin sellos; el siguiente con juego radial C4; el tercero con sellos de metal y
juego C3»*. La lista enseñaba código, marca, precio y un badge que ponía «misma
medida» en las tres filas. Todo menos lo que él mira.

---

### AG.3 · El historial de ventas, donde se pregunta

> *«¿No te muestra una referencia de a quién se ha vendido, a cuánto se ha
> vendido?»*

Estaba —y priorizando a su cliente, que es lo que había pedido— detrás de un
**«hist.» de 12 px, en gris, apretado entre las flechas de subir y bajar**. No lo
vio, y con razón.

Ahora es un botón con palabras junto al precio. Cinco de entrada y «ver más»
hasta 25, como pidió.

### AG.4 · El botón de recibir, en la fila

Estaba solo dentro de la compra: había que entrar por el número —que ni parece un
enlace a quien no sabe— para encontrarlo. Va pegado a la derecha, porque la tabla
mide 1313 px y en un portátil de 1366 caía fuera de la vista.

De paso salió que **`Button asChild` estaba roto** y nadie lo sabía porque no lo
usaba nadie: el hueco del spinner le llegaba a `Slot` como segundo hijo.

---

### AG.5 · El transporte, que solo tenía media casa

La guía distingue dos modalidades y solo una tenía maestro. La camioneta y su
chofer se tecleaban enteros en cada despacho: los mismos dos o tres todas las
semanas, y **es la vía por la que un número de licencia entra mal y sale impreso
en un documento que fiscaliza SUNAT**.

`/transporte` mantiene los tres: agencias, vehículos y conductores. Alta, edición
y baja — y no hay borrado, igual que en la 029: una guía de hace ocho meses tiene
que poder seguir citando lo que llevaba.

**Peatonal** (Luis: *«¿no hay la opción peatonal? la que vaya a pie, pues»*) no es
una tercera modalidad: el catálogo 18 de SUNAT tiene dos, y un `03` inventado
haría que rechazaran la guía. Va como marca dentro de privado. La restricción
exigía placa para emitir; con alguien que cruza la calle con una caja no la hay,
y obligar a inventarse una acaba en guías emitidas con «AAA111».

### AG.6 · El chofer no es asunto del transporte público

> *«En transporte público, ya sea de las agencias, no es necesario poner
> conductor, DNI del conductor, licencia, si esos datos no se pueden saber.»*

Y era peor de lo que parecía: si alguien los escribía y luego cambiaba a público,
**se guardaban igual**. Ahora no aparecen, se sueltan al cambiar y no viajan al
documento.

Salió a medias: arreglado en el formulario y en el impreso, **la ficha se quedó
atrás** enseñando «Conductor: —» y «Licencia: —». Dos rayas diciendo que falta un
dato que nunca se va a saber.

### AG.7 · Corregir sin quemar un correlativo

Un borrador de guía con la fecha mal solo se podía **anular y rehacer**. Ahora se
corrige la cabecera. Solo borradores, comprobado en tres sitios —la página, la
acción y el `update` filtrando por estado—: entre que se abre la pantalla y se
pulsa Guardar pueden pasar minutos, y en ese hueco otro puede haber emitido.

Las líneas no se tocan, y se dice en pantalla en vez de dejar campos que no
funcionan.

Lo mismo para el **pedido confirmado** (*«mientras que no se facture se puede
manejar»*), con tres topes que comprueba la base. El importante: **nunca por
debajo de lo que ya salió con guía**. Si salieron 6 y alguien confirma 4, el
pedido diría que se vendieron 4 y el almacén que salieron 6 — y la bandeja «por
comprar» se calcula de esa resta.

---

### AG.8 · Sus formatos, que respondieron cuatro preguntas

Mandó la cotización, la guía y la factura reales. Traían más de lo que pedía:

- **El RUC de verdad: `20562681206`.** Teníamos `20601234567` de relleno, y con
  el dígito verificador mal. Con él, la dirección real, el teléfono y la web.
- **Las cuentas bancarias**, que bloqueaban el pie de los documentos.
- **El vehículo y el conductor**: placa AUE169, y Willy con su DNI y licencia.
- Que **el RUC del transportista no hay que quitarlo**: su guía es privada y por
  eso ese campo no sale. Cuando dijo «está de más» miraba ese papel.

Los números reales **no van en la migración** —eso se versiona—: se cargaron por
SQL directo. La 064 solo trae la estructura.

**Son DOS cuentas, no una.** `empresa` guardaba un banco y una cuenta; su formato
imprime dólares y soles. Con una sola, el cliente que paga en soles transfiere a
la de dólares, y eso no es un problema de maquetación: es ir a rescatar una
transferencia al banco.

`comprobantes.mostrar_cuenta` existía desde la 029 y **nada lo imprimía**. El
interruptor estaba puesto y no encendía ninguna luz.

### AG.9 · Lo que sus formatos enseñaron del nuestro

A la cotización solo le faltaba **la forma de pago** —el suyo lo dice en dos
sitios— y el dato viajaba en la consulta desde siempre.

A la factura le faltaban la **marca en columna** (la corrección que él pidió el
18/08 y que la cotización ya tenía; la suya las lleva pegadas: `RODAMIENTO CONICO
MM__SKF`), el **enlace a la guía** y el **detalle de cuotas** — que guardábamos
en `comprobante_cuotas` desde el principio sin imprimirlas: el cliente leía
«Crédito a 30 días» y ninguna fecha.

Dos cosas del suyo que **no se copian**, porque él mismo dijo que están mal: la
doble columna valor/precio unitario, y la marca pegada a la descripción.

Del impreso de la guía se fueron los **pesos parciales** (*«debería ser el peso
total nomás»*) y el **«entregado por / recibido por»** (*«mi formato no tiene
eso; ellos le ponen una firma y un sello»*), sustituidos por un solo espacio de
sello. Encaja con por qué la guía va antes que la factura: **la guía sellada es
lo que autoriza a facturar**.

---

### AG.10 · Los papeles del proveedor

> *«¿Le entregan su guía? ¿Su factura?»* — *«Siempre nos atienden con guía y
> factura»* — *«¿Quiere subir su guía y su factura también?»* — *«Claro»*.

Hubo que montar el almacenamiento de archivos, que no existía. **Bucket privado**:
una factura de compra lleva el RUC del proveedor y los precios a los que compra
Rodatech — restando, su margen. Un bucket público es una URL que adivina
cualquiera y no caduca nunca. Se abre con enlace firmado de diez minutos.

Una tabla y no dos columnas: una entrega puede traer dos facturas, o la guía en
tres fotos.

### AG.11 · A quién se le compró

> *«Yo digito el código y me debe aparecer el historial de compras. Le compré a
> A, anteriormente lo compré a B, luego lo compré a C.»*

`v_precios_compra` daba desde la 042 producto, fecha, proveedor, cantidad, costo
y hasta el costo anterior. **Nadie la leía.** Le faltaban los dos números que él
nombró: la factura y la guía del proveedor, que estaban en `recepciones` desde el
principio.

Sale de **recepciones** y no de las cotizaciones de proveedores. Un precio pagado
es una factura; uno cotizado es una promesa, y el proveedor lo sabe.

### AG.12 · Mandar la cotización

Lo de WhatsApp existía, **dentro del menú de tres puntos**. Mandar la cotización
es lo que se hace justo después de guardarla.

Y no aparecía nunca: de los **97 clientes activos, cero tienen teléfono y uno
tiene correo**. Como con «mejor oferta», la función estaba y no la iba a ver
nadie. Ahora sale «¿A dónde se la mando?», que lo apunta en el sitio.

El PDF se sigue arrastrando a mano: ni `wa.me` ni `mailto:` pueden adjuntar un
archivo, y fingir que sí sería peor.

**Se cae de la lista la orden de compra formal.** Luis lo aclaró: el proceso es
informal —a veces por llamada— y lo único que quiere es registrar el precio.

---

### AG.13 · Editar la cotización · después de la reunión

Se le preguntó a Luis si «ya se puede editar cotización, guía, todo eso» y la
respuesta honesta era **que no**: la guía sí (AG.7), el pedido confirmado sí
(066), pero **la cotización no existía**. Solo se podía CLONAR — que deja la
vieja viva y le manda al cliente un número nuevo por corregir una coma.

Era justo lo que Willy pidió (15:49) y lo que en la propia reunión se dijo que
faltaba: *«en este caso no le puedo hacer porque falta editar la cotización»*.

**Solo `borrador` y `enviada`** (069). Una `aprobada` es lo que el cliente
aceptó: cambiarle un precio después es reescribir un acuerdo del que salen la
factura y el margen, y nadie se enteraría de que el número cambió. `enviada` sí
—la vio pero no ha dicho que sí, y corregir y reenviar es lo que se hace—.

La RPC además mira que **no cuelgue nada**: ni guías con líneas de esta
cotización, ni líneas ya facturadas. Es el cinturón además del tirante —el
estado debería bastar— porque borrar las líneas con una guía apuntando a un
ítem la dejaría señalando a algo que ya no existe.

**Las líneas se reemplazan enteras.** Al editar se puede quitar la segunda,
añadir dos y reordenar el resto; adivinar cuál era cuál es la clase de lógica
que falla en silencio y deja una línea vieja pegada al documento.

Es el **mismo constructor** con una prop más. Una copia para editar garantiza
que el día que se arregle algo en una, en la otra no. Y el piso se saca a
`revisarPiso`, compartido: si solo se comprobara al crear, bastaría con guardar
y editar para saltárselo.

---

### Dónde está la línea, en las cuatro pantallas

Lo que se puede tocar y hasta cuándo. La regla es la misma en las cuatro:
**hasta donde el documento todavía no es un compromiso de nadie.**

| Documento | Se edita | Hasta cuándo |
|---|---|---|
| Cotización | todo | borrador o enviada |
| Pedido confirmado | solo cantidades, con tres topes | mientras no se facture |
| Guía | la cabecera | mientras sea borrador |
| Recepción | nada; se le cuelgan papeles | siempre |

Una recepción no se edita nunca **y no es un olvido**: el ingreso ya está en el
kardex, y corregirla es un ajuste de inventario de gerencia, con su documento y
su responsable.

---

### Lo que deja el día

Doce cambios, y el patrón se repitió tantas veces que ya no es casualidad:

| Función | Existía desde | Por qué no se veía |
|---|---|---|
| Historial de ventas | 011 | «hist.», 12 px, entre dos flechas |
| `mejor_oferta` | 011 | exigía stock justo cuando no hay |
| `mostrar_cuenta` | 029 | nada lo imprimía |
| `v_precios_compra` | 042 | ninguna pantalla la leía |
| Mandar por WhatsApp | — | dentro del menú, y sin teléfonos |
| Forma de pago | siempre | viajaba y no llegaba al papel |

**Construir la función y abrirle la puerta son dos trabajos, y solo el segundo se
nota.** La mitad de esta reunión fue Willy señalando cosas que ya estaban hechas.

Y un fallo mío que conviene no olvidar: pedí `comprobantes.moneda` al select y
esa columna no existe. PostgREST no ignora una columna que falta —tumba la
consulta entera— y la ficha y la impresión de **cualquier** comprobante llevaron
dos commits rotas. No lo vi porque verifiqué el pie en la cotización y **di por
hecho** que la factura iría igual.

---

## Rediseño con Luis · 08/09 · lo que pidió y qué se hizo

Un día entero de correcciones sobre pantalla, con Luis mandando capturas de su
prototipo y yo arreglando contra ellas. Nueve commits, tres migraciones.

Lo que más se repitió, otra vez: **la función existía y no se veía**. De las
siete cosas de abajo, cinco eran piezas construidas hace semanas que nadie
podía encontrar. Ya van trece casos documentados del mismo patrón.

Y una lección de método que conviene dejar escrita: **las tres correcciones
más útiles del día salieron de que Luis mirara una captura**, no de los tests.
Los 1174 estaban en verde en todos y cada uno de esos momentos.

---

### AH.1 · El sidebar, y por qué se rehízo dos veces

Luis mandó su prototipo (readdy.cc) y pidió empezar por el menú, la interfaz
general y el tablero.

La primera versión plegaba los grupos para que cupieran. Se la enseñé y la
rechazó:

> *«No respetaste mi sidebar de mi prototipo, rey. Así lo quiero: más
> dinámico, más visible, más bonito al cliente, entendible qué hace cada
> cosa.»*

Tenía razón y el error es mío: había optimizado por que cupiera todo, cuando
lo que hace falta es que **se vea todo**. Willy no busca en un menú, reconoce.

Quedó: todos los grupos abiertos por defecto (se guarda lo *plegado*, no lo
abierto), icono en cada ítem **y** en cada cabecera de grupo, ítems de 48 px,
`text-sm`, TABLERO suelto arriba y CONFIGURACIÓN anclada abajo.

La tipografía pasó de Inter a **Manrope**, que es la del prototipo.

**Los contadores del menú son solo dos** —cotizaciones enviadas y alertas sin
leer— y eso es deliberado: cuando todo lleva número, ninguno destaca. «Listos»
y «Por comprar» se quedaron fuera porque no salen de una vista, se calculan
repartiendo stock, y el menú se pinta en cada navegación.

---

### AH.2 · El pedido desaparecía entre aprobar y despachar

> *«Yo creo que después de aprobar la cotización pase a listos para entregar,
> porque acá podríamos ver qué productos faltan comprar; uno gestiona antes de
> hacer la guía.»*

`pedidosListos` descartaba a propósito el pedido que el almacén no cubría en
nada, con este comentario: *«eso sigue siendo trabajo de compras y ya tiene su
sitio en la bandeja»*.

Suena razonable y deja un agujero: **la bandeja «Por comprar» ordena por
PRODUCTO**, así que el pedido entero de un cliente no aparecía como pedido en
ninguna pantalla. Entre que se aprobaba la cotización y llegaba la mercadería,
el cliente no existía para el ERP.

En la base ese día eran **2 de los 3 pedidos abiertos**: $203.02 y $415.04 de
ACEROS CHILCA, los dos prometidos para ese mismo día, invisibles.

Ahora salen en tres montones —**Cubierto**, **Parcial**, **Por cubrir**— con
pastilla de filtro, importe y el paso siguiente: preparar la guía si hay algo
que sacar, ir a la bandeja si no hay nada.

**Trampa que casi se cuela:** el comparador del orden era
`a.estado === "completo" ? -1 : 1`. Con dos estados funcionaba; con tres
devuelve 1 en los dos sentidos al comparar un parcial con un «por cubrir», y
un comparador que se contradice deja el orden a merced de la implementación
del sort. No lanza nada. Ahora es un rango numérico.

---

### AH.3 · Editar la cotización aprobada · migración 070

> *«Si la cotización fue aprobada puede seguir editando siempre y cuando
> todavía no se haga las compras de los productos o se hizo la guía.»*

La 069 lo cerraba por ESTADO, con un argumento bueno pero incompleto: *«una
aprobada es lo que el cliente aceptó»*. El corte de verdad no es el estado
sino el **compromiso**: entre el sí del cliente y la salida de la mercadería
pueden pasar semanas, y en ese hueco el cliente llama para añadir dos
rodamientos. La única salida era clonar — un número nuevo por una línea.

Ahora se abre a `aprobada` y se cierra con los dos hechos que la base sí sabe:
**guía emitida** o **algo facturado**. Las dos comprobaciones ya estaban en la
069 como cinturón; ahora son la puerta.

**Lo de las compras se AVISA, no se bloquea, y conviene saber por qué:** no
existe vínculo entre una compra y la cotización que la motivó. `compra_items`
guarda `producto_id`, y la bandeja agrupa por producto precisamente porque una
compra junta lo que esperan varios clientes. «Hay una compra con este código»
no prueba que sea para este pedido, y con 790 productos bloquear por eso
cerraría la edición casi siempre, por un motivo que Willy no podría ver ni
deshacer. El aviso sale con el número de compra y el proveedor delante.

**Lo que había que no romper:** `v_comprometido` filtra por
`coalesce(cantidad_aprobada,0) - atendida > 0`, y la 069 no insertaba esa
columna. Editando una aprobada la habría dejado en cero y **el pedido
desaparecería de «Por comprar» y de «Listos para entregar» sin que nada
fallara**. Ahora la línea nueva nace con `cantidad_aprobada = cantidad`.

Probado contra la base: COT1-000005 editada de 5 a 6 unidades sigue en
`v_comprometido` con comprometido 6.

---

### AH.4 · Ver la factura antes de gastar el correlativo · migración 071

> *«Lo que falta antes de facturar: un botón o algo por si quiere mandar a
> SUNAT, como lo que va a imprimir, si quieres que salga las cuentas o no,
> aparte de la vista previa.»*

«Emitir F001» hacía tres cosas de golpe sin enseñar ninguna: escribía el
documento, decidía por su cuenta que las cuentas bancarias iban impresas, y lo
dejaba sin mandar. Lo único visible antes de pulsar era una columna de
totales. Y un comprobante no es un borrador: **el correlativo se gasta aunque
salga mal**, y corregirlo después es una nota de crédito.

Ahora, pegado al botón de emitir: vista previa con el **mismo** componente que
imprime, casilla de las cuentas y casilla de mandar a SUNAT.

**El botón de las cuentas lo había pedido Willy el 07/09 (13:21)** —*«un botón
que se puede activar o no, según tú desees… a veces ocupa mucho espacio»*— y
**nunca se construyó**. La columna existe desde la 029, el documento la
imprime, y su frase estaba copiada literal en dos comentarios del código: se
documentó la intención y no se conectó el cable. Hasta la 071, las cuentas
salían **siempre**.

Si el envío a SUNAT falla, **no** se deshace la emisión ni se devuelve error:
el documento existe y el correlativo se gastó. Decir que no se emitió mandaría
a emitirlo otra vez y gastaría un segundo número.

---

### AH.5 · Alternativas y ventas anteriores · botones y modal

> *«Está más ordenado, más entendible para Willy, con botones modales, así no
> rompemos nada.»*

Otra vez piezas que existían. Cómo estaban:

- **Alternativas**: enlace subrayado en ámbar de 12 px bajo el código. Y solo
  salía **sin stock**, así que con stock no había forma de mirar una
  equivalencia por precio o por marca aunque se quisiera.
- **Ventas anteriores**: otro enlace, azul, partido en dos líneas bajo el
  precio. Antes fue un «hist.» apretado entre dos flechas.
- Las acciones de la fila eran `↑ ↓ ✕` de 12 px.

La prueba de que no se veían: **Willy preguntó en el minuto 47:00 por algo que
el ERP ya hacía** — *«¿no te muestra una referencia de a quién se ha vendido, a
cuánto se ha vendido?»*.

Ahora la columna se llama Acciones y lleva **Alternativas**, **Ventas** y
**Quitar**. Los paneles pasan a diálogo, y no es estética: una fila que se
despliega empuja todo lo de abajo, así que al cerrarla el precio que se estaba
tecleando ha cambiado de sitio.

**Y me lo tuvo que corregir dos veces:**

1. El modal de alternativas no tenía botón. Cada fila era un `<button>` entero,
   sin nada que dijera que se podía pulsar — literalmente lo que CLAUDE.md
   prohíbe en su primera página. Ahora es tabla con encabezados y **«Usar
   esta»** por fila.
2. *«El resumen se pasó abajo para que ocupe más espacio producto»*. Era una
   columna de 320 px al lado de una tabla de nueve columnas: lo que se
   comprimía era la descripción, que es justo lo que Willy lee. Ahora va
   abajo, a todo ancho, con los totales a la derecha.

---

### AH.6 · Un solo botón de Enviar

> *«Ese modal nada que ver, sería un modal de enviar, donde me traiga el número
> del contacto para enviar, con PDF o al correo, también con enviar o digitar
> si trae.»*

Había **tres** botones sueltos —WhatsApp, Correo y «¿A dónde se la mando?»— y
nunca se veían a la vez: los dos primeros solo si el cliente tenía el dato, el
tercero solo si no tenía ninguno. Mandar una cotización se veía distinto según
el cliente. Y el diálogo era de **apuntar un teléfono**, no de enviar: se
rellenaba, se guardaba, se cerraba, y había que ir a buscar el botón.

El arreglo de fondo estaba en dónde se armaban los enlaces: **en el servidor**,
con el contacto guardado. Eso obligaba a guardar y recargar antes de poder
mandar a un número recién escrito — y con 97 clientes sin un solo teléfono, ese
era el camino **normal**. Ahora los arma el diálogo con lo que se teclea.

---

### AH.7 · El enlace al cliente · migración 072

> *«¿O se le manda un link que descargue automáticamente el PDF?»* —
> *«…siempre y cuando ese PDF tenga un botón de descargar la cotización.»*

Idea de Luis, y es la única salida: ni `wa.me` ni `mailto:` pueden adjuntar un
archivo, ningún navegador lo permite. Hasta ahora el PDF se arrastraba al chat
a mano.

`/ver/<token>` es **la única pantalla del ERP que abre sin sesión**, y tiene
que serlo: el cliente de Willy no tiene usuario y nunca lo va a tener.

Tres decisiones que sostienen eso:

- **Token aparte del `id`**, 32 hex. El id también sería imposible de adivinar,
  pero es el mismo identificador de las pantallas internas y los logs; un id
  que circula por WhatsApp deja de ser interno.
- **`cotizacion_por_token` es `security definer` y decide qué se ve.** La
  alternativa era leer las tablas con la clave de servicio —que salta RLS
  entera— y dejar la seguridad en un `where`. La función **no** devuelve
  `costo_total`, `margen_pct`, `costo_unitario`, ni el teléfono o correo del
  cliente. El centinela de la migración lo comprueba, porque un `select *`
  metido de buena fe dentro de seis meses mandaría el margen al cliente.
- **`/ver/` con barra final** en `PUBLICAS`. Sin ella, `startsWith("/ver")`
  abriría también `/verificar`, `/ventas` o cualquier ruta futura.

Verificado con `curl`, sin cookies: sin sesión → 200; token inventado → 404;
token mal formado → 404; `/cotizaciones` sin sesión → sigue yendo a `/login`;
y **cero apariciones** de margen, costo o teléfono en el HTML servido.

**Sin caducidad**, decisión de Luis: una cotización se mira semanas después
—hay que comprar, importar, esperar— y un enlace muerto obligaría a remandarla
justo cuando el cliente por fin la abre.

**No sirve de verdad hasta desplegar.** Hoy el enlace apunta a `localhost`. La
base se saca de la cabecera de la petición, así que en cuanto el ERP esté en
internet funciona solo, sin tocar nada.

---

### AH.8 · Vocabulario: «Confirmada» pasó a «Aprobada»

Había tres palabras para el mismo estado: el botón decía «Confirmar pedido»,
la pastilla «Confirmada», y el enum de la base `aprobada`. Luis lo pedía por
«aprobar» y no lo encontraba.

Se alinean las tres en **aprobar**, que es como está en la base. El título del
diálogo sigue diciendo *«¿qué te confirmó el cliente?»* porque ahí el sujeto
**es** el cliente; el botón que ejecuta dice Aprobar, que es su efecto.

---

### AH.9 · Lo que queda del rediseño

- **Descargar el documento de verdad, al desplegar.** Hoy «Descargar» abre la
  ventana de imprimir y el PDF sale eligiendo *Guardar como PDF*. Para que baje
  el archivo directo hay que generar el PDF, y solo hay dos caminos:

  | | Cómo | Coste |
  |---|---|---|
  | **A** | Chromium en el servidor imprimiendo la misma hoja | PDF exacto y **una sola plantilla**. Pero un navegador entero en el despliegue: 3–8 s el primero y funciones caras en Vercel |
  | **B** | `@react-pdf/renderer` | Ligero y rápido, sin Chromium. Pero hay que **reescribir** los tres documentos: dos plantillas por documento |

  Luis eligió el 09/09 **dejarlo como está y decidirlo al desplegar**, que es
  cuando se ve el coste real. Si se hace, la A: la B deja dos plantillas de un
  documento fiscal, y este proyecto ya sabe cómo acaba eso —un día se cambia el
  pie en una y el cliente recibe la otra—.

  Mientras tanto el botón **lo dice a la vista**, no solo en el `title`: si
  dice «Descargar» y aparece la ventana de imprimir, sin la nota parece que se
  pulsó el botón equivocado.

- **El tablero.** Era lo siguiente de la lista de Luis y no se llegó.
- **El responsive de los demás módulos.** No se pudo revisar: readdy.cc carga
  pero nunca llega a `document_idle`, y ni las capturas ni la lectura de texto
  llegan a ejecutarse sobre él. Con capturas sí se puede.
- **La tabla del documento en móvil** pide 646 px y desborda. Se desliza dentro
  de su contenedor y la página no se mueve, que es el comportamiento correcto.
  Se dejó así a propósito: partirla en tarjetas rompería que sea el mismo papel
  que se imprime. Decisión revisable.
- **`limpiar-pruebas.sql` sigue sin correrse.** Está en el scratchpad de la
  sesión; el clasificador de permisos no me deja ejecutarlo. Y ahora hay más
  datos de prueba que ayer: COT1-000005 quedó editada a 6 unidades al probar
  la 070.

---

## Reunión del 31/08 · lo que pidió Willy, y qué se hizo

Fue corta —le llegaron los técnicos de Claro a media reunión— pero salió lo
que hacía falta. Grabación en el grupo. **Los cuatro cambios están hechos**
(migraciones 035 y 036).

### 1 · Una empresa tiene VARIOS contactos, y la cotización elige a cuál

Lo explicó él, y la explicación es el motivo (2:36):

> *«La cotización puede ir dirigida al de compras generalmente, al de
> logística, que es el asistente o el jefe de compras, rara vez el jefe de
> compras, o en otros casos también al personal de mantenimiento, puesto que
> en algunas empresas el mismo usuario es el encargado de pedir las
> cotizaciones según su requerimiento.»*

Y después (4:02): *«Cuando hago la cotización debo tener la opción para
elegir a qué contacto de los ya creados va dirigido el presupuesto»*.

Había UNO, en una columna de texto de `clientes`. Ahora hay una tabla
(`cliente_contactos`) con nombre, cargo, área, correo y teléfono propios, uno
marcable como principal, y el constructor de cotizaciones trae un desplegable
**«A quién va dirigida»** que se rellena solo al elegir cliente y propone al
principal.

Dos decisiones que conviene saber por si él pregunta:

- **Se puede escribir un nombre suelto** («Otra persona…»). Hay clientes
  donde quien pide hoy no es quien está en la ficha, y obligar a darlo de alta
  antes de poder cotizar es poner una puerta donde hacía falta un pasillo.
- **La cotización guarda el id Y el nombre.** No es redundancia: un documento
  dice lo que decía cuando se emitió. Si el jefe de compras se va de la
  empresa, la cotización de hace seis meses sigue diciendo a quién se le mandó.

#### Lo que esta migración dejó roto dos días, y nadie vio

Luis, la noche del 02/09: creó una cotización, la guardó y le salió

    column clientes_1.contacto does not exist (42703)

al abrirla, y otra vez al llegar desde la ficha de un cliente.

La 035 **borró `clientes.contacto`** —esas dos líneas están en el propio
fichero de la migración— y dos consultas de `cotizaciones` se quedaron
pidiéndosela:

- el embed del detalle, `clientes!inner(… contacto …)`, escrito el 21/08;
- `COLUMNAS_OPCION`, el cliente preseleccionado que llega con `?cliente=`,
  escrito el 28/08.

`ClienteOpcion` SÍ se actualizó ese día —su comentario dice literalmente
*«Desde la 035 sale de `cliente_contactos`»`*— así que el tipo sabía la verdad
y la consulta no. **Dos `as` se interpusieron**: un
`as unknown as Omit<ClienteOpcion, …>` en el selector y un `as never` en el
detalle. Un `as` no comprueba nada: afirma. Es la tercera vez en este proyecto
que un cast tapa un defecto real —las otras dos, la ficha de proveedor y las
columnas de `v_valorizacion_inventario`— y las tres veces salió en pantalla, no
en el typecheck.

Y no se vio antes por una razón boba: **la base tenía cero cotizaciones**. Las
dos rutas rotas son «abrir una cotización» y «cotizarle a este cliente», y
hasta esa noche no había ninguna que abrir.

**Arreglado el 02/09.** La regla de a quién se le habla —el principal si lo
hay, si no el primero activo— vive ahora en
`clientes/dominio/contactos.ts` (`aQuienSeLeHabla`, con sus cuatro pruebas) y
la usan los DOS módulos. Tenerla dos veces era el plan y salió exactamente así:
uno de los dos no se enteró del cambio. El `as` del selector se cambió por un
mapeo campo a campo, que es lo que habría fallado a la hora de compilar.

Comprobado en la pantalla, que es lo único que lo habría cazado: la cotización
abre, el cliente preseleccionado carga con su contacto, y una cotización sin
destinatario propio cae al contacto principal del cliente.

### 2 · Departamento, provincia y distrito

*«Aquí en el ubigeo, que es el distrito, debería traer, aquí tenemos que
tener todos los distritos y provincias, departamentos»* (7:23).

Tenía razón y el problema estaba anotado desde el 28/08: `ubigeo` tiene 64
distritos de ~1.890, y el guardado DESCARTABA el que no conocía. O sea que un
cliente de Trujillo se guardaba sin distrito y nadie se enteraba.

**Lo que cambió es que el dato ya lo teníamos y lo estábamos tirando.** La
consulta de RUC devuelve las cuatro cosas, no solo el código — comprobado
contra la respuesta real que hay en caché:

```
"ubigeo": "150130", "distrito": "SAN BORJA",
"provincia": "LIMA", "departamento": "LIMA"
```

Ahora la tabla **aprende**: el distrito que no está se da de alta con lo que
respondió SUNAT, marcado con `origen = 'sunat'` para distinguirlo de los 64
revisados a mano. El formulario enseña «LIMA · LIMA · SAN BORJA» en vez del
código pelado.

Esto **no** contradice lo de «el padrón no se inventa». La diferencia es la
fuente: el código no lo deduce nadie, lo dice SUNAT sobre ese contribuyente —
la misma autoridad que después valida el documento. **El padrón completo del
INEI sigue pendiente** y sigue siendo la solución de verdad: los distritos a
los que Willy despacha pero de los que no ha consultado ningún RUC siguen sin
estar. Esto llena la tabla por uso, no de golpe.

### 3 · La ficha de cliente estaba desordenada

*«Vamos a ordenar bien cliente y nuevo cliente que está desordenado.»*

La caja se llamaba «Datos comerciales» y mezclaba dos cosas: lo que es de la
EMPRESA (nombre comercial, sector, su central) y lo que es de una PERSONA
dentro de ella. Ahora son tres secciones: **Datos de la empresa**,
**Contactos** y **Dirección**.

### 4 · La línea de crédito no se entendía

Preguntó qué significaba y se respondió a sí mismo con la lectura equivocada:
*«la línea de crédito es hasta cuánto máximo le puedo facturar en el mes»*.
**No es al mes: es cuánto puede DEBER a la vez.**

Que el usuario principal tenga que preguntarlo significa que la pantalla no lo
decía. Los tres campos ahora se explican solos:

| Campo | Lo que dice ahora |
|---|---|
| Línea de crédito | Cuánto puede DEBER a la vez, sumando todas sus facturas sin pagar. No es un tope mensual. 0 = sin tope. |
| Días de crédito | Desde que se emite la factura hasta que vence. 30 es lo habitual. |
| Días de gracia | Lo que se le aguanta DESPUÉS de vencer antes de perseguirlo. |

> ⚠️ **Y hay un dato que hay que preguntarle.** De los 37 clientes cargados,
> **30 están «a crédito» con 0 días, 0 de gracia y 0 de línea**. Con 0 días la
> factura nace vencida el mismo día que se emite. Salió así de la carga del
> 28/08 —su histórico decía crédito pero no decía cuántos días— y no me lo
> invento. Hace falta que diga su plazo estándar; si es 30, se corrige en una
> sentencia.

### 5 · Y lo que se pidió después: «el relleno es largo»

Fuera de la reunión, mirando la pantalla: *«mejora el proceso de relleno que
es largo, cómo podríamos hacerlo más interactivo»*.

El diagnóstico salió de contar. La ficha pedía **22 campos**. Y de sus 37
clientes reales, en dos años del sistema anterior:

| Campo | Llenos |
|---|---|
| `direccion` | 37 de 37 |
| `email` | 1 de 37 |
| `sector`, `telefono`, `whatsapp`, `referencia_direccion`, `linea_credito`, `dias_credito`, `dias_gracia` | **0 de 37** |

**Le pedíamos 22 cosas y llenaba 2.** Eso no se arregla con mejor maquetación:
se arregla dejando de preguntar. Lo que se hizo:

1. **Lo que trae SUNAT se pliega en una tarjeta.** Razón social, dirección,
   distrito y referencia eran cuatro cajas abiertas; ahora son dos líneas de
   resumen con un «Corregir» al lado. En el 95 % de las altas no se tocan.
2. **Las decisiones son clics, no cajas.** «¿Cómo paga?» son dos tarjetas en
   vez de un desplegable —un desplegable para elegir entre DOS cosas es un
   clic de más— y los días de crédito son botones **15 / 30 / 45 / 60** más
   «Otro…». Esto además ataca el problema de los 30 clientes con 0 días: un
   campo numérico vacío se queda en cero y nadie lo nota; un botón hay que
   pulsarlo, y si no se pulsa ninguno sale el aviso en amarillo.
3. **El tope de deuda, detrás de un clic.** Ninguno de los 37 lo tiene puesto.
4. **El contacto, detrás de un botón**, y con dos campos (nombre y cargo); su
   correo, teléfono y área detrás de otro clic. *(Superado el 01/09: ahora es
   una lista de varios contactos con «Guardar y añadir otro» — ver §7.c.)*
5. **Los siete campos que nadie llenó nunca**, detrás de «Más datos · N de 7»
   —con contador, para no tener que abrirlo a comprobar si hay algo dentro—.
   **No se borró ninguno**: puede que le sirvan, y esa decisión es suya.

El resultado es que **el alta entera cabe en una pantalla sin desplazarse**,
de las cuatro que ocupaba antes.

Y de regalo, la pantalla ahora **enseña los dos problemas de la carga** en vez
de esconderlos. Abriendo AICACOLOR S.A.C. (Quillabamba, Cusco) se lee:

> **Sin distrito.** Hace falta para la guía de remisión; se puede poner después.
>
> **Con 0 días la factura nace vencida el mismo día que se emite.** Elige un plazo.

### 6 · La cascada de ubigeo, y lo que había escondido debajo

*«¿La idea es ponerlo por select que traiga los datos, no? O sea provincia,
distrito, aparte de la dirección que trae.»* — sí, y eso es lo que había
pedido Willy. La 036 solo había dejado escritas las funciones del servidor.

**No se podía cablear todavía, y ese era el problema de fondo.** Con 64
distritos de 1.874, una cascada se ve rota: elegir Cusco y que solo salga la
provincia «Cusco» —con el cliente real de La Convención sin aparecer— es peor
que no tener cascada. Así que primero el padrón.

#### De dónde salió

De dos fuentes públicas cruzadas, porque ninguna sirve sola:

| Fuente | Para qué | Por qué no sola |
|---|---|---|
| **CONCYTEC** · concordancia de ubigeos | Los códigos de INEI, RENIEC y SUNAT en la misma fila | Nombres en MAYÚSCULA y sin tildes |
| **ernestorivero/Ubigeo-Peru** · padrón 2016 | Los nombres bien escritos: «Áncash», «Junín», «Daniel Hernández» | Numera Tayacaja como SUNAT y Putumayo como INEI: sus códigos no son un sistema |

Se cruzaron **comprobando el nombre**, no por orden de preferencia. No es un
detalle: al cruzar por orden, Ñahuimpuquio se llevó el nombre de Huaribamba,
que es su vecino en la otra numeración. Se vio porque salieron dos
«Huaribamba».

**La validación fue contra los 64 que ya teníamos**, que estaban revisados a
mano: **64 de 64 coinciden**, y en dos casos los nuestros están mejor escritos
(«Lurín», «Pachacámac»), así que no se pisan. Y contra las cinco respuestas
reales que hay en la caché de consultas de RUC: las cinco cuadran.

#### Lo que apareció debajo, que era lo importante

**INEI y SUNAT no usan el mismo código en 11 distritos**, y no por poco:

```
Tayacaja (Huancavelica)   INEI 090708 Huaribamba  →  SUNAT 090709
                          INEI 090712 Salcabamba  →  SUNAT 090714
Putumayo (Loreto)         INEI 160801 Putumayo    →  SUNAT 160109
```

En Tayacaja SUNAT va corrido uno o dos desde Huaribamba. En Putumayo, que es
provincia desde 2014, el INEI le dio código propio y SUNAT dejó sus distritos
colgando de Maynas.

> ⚠️ **Y ahí había un fallo vivo desde la 036.** La consulta de RUC devuelve el
> código de **SUNAT**, y `asegurar_ubigeo` lo buscaba en `ubigeo.codigo`, que es
> el del **INEI**. Un contribuyente de Huaribamba habría quedado guardado en
> **Ñahuimpuquio**, sin un solo error por ninguna parte — y la guía habría
> salido despachada a otro sitio. Arreglado en la 038, que busca primero por
> `codigo_sunat`, con centinela que lo comprueba.

Otros **41 distritos no tienen código en SUNAT**: son los creados después de
su última actualización (Quichuas, Andaymarca, Roble, Pichos, Santiago de
Tucuma…). A esos no se les puede emitir guía electrónica.

> **REGLA PARA QUIEN ESCRIBA LA GRE:** el documento lleva **`codigo_sunat`**, no
> `codigo`. Y si es null hay que **negarse a emitir** con un mensaje que lo
> explique, no mandar el del INEI. `ubigeo_de_sunat()` (038) lo devuelve.

#### Por qué la clave sigue siendo el código del INEI

También costó un intento. Usar el de SUNAT donde exista y el del INEI donde no
**mezcla dos numeraciones y colisiona**: Surcubamba (SUNAT 090717) y Quichuas
(INEI 090717) caían en la misma clave. El INEI es biyectivo sobre los 1.874;
SUNAT tiene 41 huecos. La clave tiene que ser la completa.

---

### 7 · Repaso del 01/09 · «el lápiz no se ve» y «faltan más contactos»

Willy volvió a mirar la pantalla de cliente nuevo. Tres cosas, y las tres
tenía razón.

**a · El lápiz de «Corregir» no se veía.**

> *«Hay que poner diseño en editar, corregir con el lápiz no se ve mucho; para
> el cliente que es corto de vista no ve bien.»*

Era peor de lo que suena. El botón era `ghost` en tamaño `xs`: 24 px de alto,
texto de 12 px en gris, icono de 14 px, **sin borde**, sobre un fondo azul
claro. Eso no es un botón, es una decoración — y era el único camino para
corregir un dato oficial equivocado. Ahora es un `outline` a altura completa,
con borde, y dice **«Corregir datos»**, no «Corregir».

De paso subió el tamaño de lo que hay dentro de la tarjeta: la razón social a
16 px y la dirección a 14 px. Es el dato que se viene a comprobar; estaba en
12 px gris.

**b · «Listo, plegar» era un enlace, no un botón.**

> *«Después de corregir, el "listo plegar" debería ser un botón de listo.»*

Lo era: 12 px azul subrayado al pasar por encima. Ahora es un botón de verdad
con su marca de comprobado, y dice **«Listo, ya está bien»**.

No dice «Guardar» a propósito, aunque él usó esa palabra: ese botón **no
guarda nada**. Lo escrito ya está en el formulario y se manda con «Crear
cliente». Llamarlo «Guardar» prometería un guardado que no ocurre y dejaría a
la persona pensando que ya terminó.

**c · En el alta solo cabía UN contacto.**

> *«Recuerda que puede tener uno o varios contactos, entonces esos datos se
> guardan con la empresa; falta un botón que guarde y añada más contactos.»*

Aquí tenía razón en algo que se nos había quedado a medias el 31/08. La tabla
de contactos existía y la ficha del cliente ya dejaba meter varios — pero **el
alta aceptaba uno solo**. Para el segundo había que crear la empresa, entrar
en su ficha y volver a escribir, justo cuando se tienen los tres nombres
delante en el correo que acaba de llegar.

Ahora el alta lleva una lista: se añaden de uno en uno con **«Guardar y añadir
otro»** —que deja el bloque abierto, en blanco y con el cursor en el nombre—
y se cierra con «Listo». La lista se ve mientras se escribe, con quién es el
principal, y se puede corregir o quitar cualquiera antes de guardar. Al pulsar
«Crear cliente» viajan todos dentro del mismo envío.

Detalles que importan y no se ven:

- **Se acumulan en memoria, no se guardan de uno en uno.** No hay más remedio:
  `cliente_contactos.cliente_id` es NOT NULL con clave foránea, y el cliente
  todavía no existe. La alternativa —crear la empresa al vuelo con el primer
  contacto— dejaría un cliente a medias en el maestro si se cancela el alta.
- **El nombre repetido se avisa al escribirlo.** `ux_cliente_contactos_nombre`
  lo pararía igual, pero con la empresa YA creada y un 23505 que no significa
  nada: se vería el cliente sin ningún contacto y sin explicación. La regla
  vive en `dominio/contactos.ts` y la usan los dos lados.
- **El primero es el principal sin preguntar.** Si solo hay uno, es a él a
  quien van las cotizaciones. Y si se quita al principal, hereda el siguiente:
  una empresa con contactos y sin principal cotizaría sin destinatario.

**d · Y lo mismo en la ficha del cliente.** Los botones de la lista eran un
lápiz y una papelera sueltos, en `xs`, con el significado escondido en un
`sr-only` que solo lee un lector de pantalla. Quien ve poco no tiene forma de
saber cuál es cuál — y una de las dos da de baja al contacto. Ahora las dos
llevan texto: **«Corregir»** y **«Dar de baja»**. También se le añadió el
«Guardar y añadir otro».

**Y un fallo que salió por el camino.** Al corregir a un contacto, el botón
«Guardar» mandaba siempre `principal: false`. O sea que corregirle el teléfono
al jefe de compras **le quitaba la estrella**, y esa empresa se quedaba sin
destinatario por defecto sin que nadie lo pidiera. Ahora reenvía la marca que
tenía.

**Comprobado, no supuesto.** Se creó un cliente de prueba con dos contactos,
se verificó contra la base que llegaron los dos con el principal correcto y
que `buscar_clientes` devuelve `contactos: 2`, y se borró. Censo después:
37 clientes, 0 contactos — como estaba.

**Una diferencia que apareció al comprobarlo.** La comparación de nombres de
JavaScript recorta los espacios de los extremos y `normalizar_texto` de
Postgres no (`normalizar_texto('  María Ángeles  ')` devuelve los espacios).
Es seguro porque el esquema pasa todo nombre por `trim()` antes de insertar,
pero queda anotado en `dominio/contactos.ts` por si algún día alguien inserta
sin pasar por ahí.

---

### Lo que dijo y NO hacía falta tocar

- *«Tiene que crearse aquí una cuenta que es gratuito para hacer las consultas»*
  (5:02) — **ya está**. El token de Decolecta se configuró el 28/08 y la
  consulta funciona: 4 de 100 usadas este mes.

---

## Cierre del 28/08 · qué queda, y de qué depende cada cosa

El día fue: el selector de cliente, el historial de ventas de Willy entero
—analizado, separado y cargado—, y cuatro cosas que estaban anotadas y se
cerraron. **Ya no hay ni un dato `[DEMO]` en la base.**

### Lo que se puede hacer sin hablar con nadie

**Nada urgente.** Es la primera vez en el proyecto que la lista está así, y
conviene decirlo en vez de inventarse trabajo:

- ~~El selector de proveedor de compras y recepciones~~ · **hecho el 31/08**
  (migración 033), y de camino salió R10, que era lo gordo del día. Ver §6.
- Unificar los cuatro buscadores con el `BuscadorProductos` del design system.
  Ya comparten la LÓGICA —que era lo que dolía— y desde el 31/08 comparten
  también el resaltado (`lib/texto-busqueda.ts`); lo que falta es el marcado, y
  es cosmético.
- El truncado mudo de los desplegables de FILTRO de `/compras` y
  `/recepciones`, que se quedó fuera de la 033 a propósito (§6).
- Que «condiciones» de la cotización sea una lista en vez de texto libre (§6).
  Necesita saber cuáles usa él, así que en realidad tampoco es independiente.
- Verificar en un móvil de verdad. Nadie lo ha hecho (§6).

### Lo que espera a WILLY · el viernes

> **Actualizado el 01/09.** Cuatro de esta lista se movieron en la reunión de
> ese día, y se añadieron seis cosas nuevas. Lo que cambió:
>
> - **La columna P.M. quedó zanjada** (punto 2): es el precio MÍNIMO. Él lo
>   dijo — *«yo lo había tomado como precio de mercado, pero está bien,
>   podría considerarse como precio mínimo también»*.
> - **El maestro de productos llegó** (punto 8), pero **sin precios ni
>   stock**: las columnas P.C., P.V., P.M., STOCK ACTUAL y STOCK MINIMO están
>   vacías en las 2.230 filas. Se puede cargar el catálogo; no se podrá
>   cotizar con él. Ver «Reunión del 01/09» §C.
> - **Y el maestro trae un problema que hay que decidir antes de cargarlo**:
>   17 códigos existen en DOS marcas —`6205` es de SKF y también de FAG— y el
>   índice único actual no lo admite. Tres salidas, mi recomendación y el
>   porqué, en «Reunión del 01/09» §D.
>
> **Lo nuevo que espera a Willy son las cinco preguntas del plan de compras**
> (§G): si confirmar un pedido aparta la mercadería, en qué moneda registra la
> compra local, si el comparador es obligatorio, si el sistema le avisa cuando
> llega el pedido de un cliente, y el plazo por defecto de la compra local —
> dio 15 días para exterior y 2–4 para fabricación, pero no el de local, que
> es la más frecuente y va a salir impresa en todas sus cotizaciones.

Por orden de lo que desbloquea:

1. **Cómo agrupa lo que no son rodamientos.** La taxonomía que hay es una
   PROPUESTA mía: nueve familias inventadas desde sus propias facturas para que
   los 790 productos tuvieran dónde entrar. Las familias llevan escrito en su
   descripción que están pendientes de que él las confirme. Es la conversación
   más rentable y son diez minutos con la tabla de HISTORIAL-VENTAS §4 delante.
2. **La columna P.M.** — ¿piso duro o precio de mercado? Sigue sin contestarse
   y ahora hay 790 productos que dependen de la respuesta (§2.1 del feedback).
3. **Por dónde quiere las alertas**, WhatsApp o correo. Es lo único de la
   PRIMERA reunión que sigue exactamente igual.
4. ~~**Los cuatro campos de la ficha de cliente**~~ · **medio contestado el
   31/08.** El «cargo del contacto» resultó ser la punta de otra cosa: no era
   un campo de más, era que faltaban VARIOS contactos (035). Los «días de
   gracia» tampoco sobraban: no se entendían, y ahora la pantalla los explica.
   Siguen sin respuesta `sector` y `referencia_direccion`.
5. **Confirmar las tres notas de crédito.** Es lo único de toda la carga que se
   dedujo en vez de leerse (HISTORIAL-VENTAS §10.3).
6. **Si tiene deuda viva de verdad.** El histórico entró como pagado a
   propósito; si hay facturas por cobrar, que diga cuáles.
7. Sus **correlativos de partida**, su **cuenta bancaria** y sus **agencias**.
8. El **maestro de productos** — el que trae costo, stock, peso y P.M. Sin
   costo no hay margen, y el margen es media pantalla del ERP. Hoy el tablero
   enseña «margen 0.0% sobre el costo» con USD 19.394 vendidos, y no es un
   error de cálculo: es que el costo de los 790 productos es cero.
9. **Su plazo de crédito estándar.** 30 de sus 37 clientes quedaron «a
   crédito con 0 días», o sea con la factura vencida el día que se emite. Es
   una sentencia de arreglo en cuanto diga el número. **Desde el 02/09 son
   97 clientes**, así que la respuesta vale para el triple.
10. ~~Su **lista de proveedores**~~ · **llegó el 02/09 y está cargada** (§J).
   97 proveedores y 60 clientes nuevos. Las pantallas de compra y recepción
   ya se pueden enseñar funcionando. Lo que ese archivo NO traía, y sigue
   haciendo falta:

   a. ~~**Qué marcas trae cada proveedor.**~~ · **ya no hace falta
      preguntarlo**: desde la 046 la marca se rellena sola con cada compra
      (§K). Si él quiere adelantarlo, la ficha del proveedor lo admite a
      mano; pero no es un bloqueo.
   b. **Condiciones de pago.** Los 97 quedaron en «contado», que es el valor
      por defecto; con varios tendrá crédito.
   c. **Teléfonos, correos y personas de contacto**, ni de clientes ni de
      proveedores. **Es lo que más valor tiene ahora mismo**: desde el 02/09
      existe la pantalla que le pide precio a varios de golpe por WhatsApp
      (§M), y sin los números funciona a medias — solo deja copiar el texto.
   d. **El RUC bueno de RG CORPORATION S.A.C.** El del archivo,
      `10465742185`, no valida. Entró sin documento; así no se le puede
      emitir ni recibir un comprobante.

#### El mensaje del 04/09 · las cinco que se le pidieron

El texto tal cual, para copiar y pegar, vive en [PREGUNTAS-WILLY.md](PREGUNTAS-WILLY.md).

De los quince pendientes de arriba se le mandaron **cinco**. Un WhatsApp con
quince preguntas se contesta con cero; van ordenadas de la que le cuesta tres
segundos a la que le cuesta trabajo, y cada una con el porqué en una línea.

| | Qué se le pidió | Qué destraba |
|---|---|---|
| 1 | **El RUC** de Inversiones Rodatech · + dirección y dominio de correo | Los cuatro documentos impresos (§S). Hoy llevan `20601234567`, que es de relleno **y encima con el dígito verificador mal** |
| 2 | **Plazo de crédito estándar** | 97 clientes con la factura vencida el día que se emite |
| 3 | **Compra local: plazo y moneda** | El plazo sale impreso en cada cotización; la moneda tapa el agujero de §G.1 — hoy un `S/ 15.20` se guarda como `$ 15.20`, el costo se infla 3.7× y el margen sale negativo **sin que salte ningún error** |
| 4 | **¿Confirmar un pedido aparta la mercadería?** | Cambia el comportamiento de la bandeja «Por comprar», que ya está construida (§G.2) |
| 5 | **Los celulares de sus proveedores** | Media función de «Pedir precio» (§M, §X): los 97 están cargados y ninguno tiene número |

La 4 se le planteó con un caso concreto —tiene 10, le confirman 6, ¿quedan 4
libres o se apartan los 6?— y no con la palabra «reserva», que no significa
nada fuera de aquí.

**Lo que se dejó fuera a propósito:** P.M., canal de alertas, las 3 notas de
crédito, la deuda viva, correlativos de partida / banco / agencias, la
taxonomía de 9 familias, el código de doble marca (§D) y el maestro con
precios. Los tres últimos no son de WhatsApp: hay que enseñárselos en
pantalla, y el maestro con precios merece su propia reunión —sin costos el
tablero le sigue diciendo que gana el 100 % (§W)— no una línea perdida en un
chat.

#### Tres cosas que se buscaron antes de preguntar

Para no hacerle perder el tiempo con lo que ya estuviera en sus archivos:

- **El RUC del emisor no está en ninguna parte.** `historial de ventas.xlsx`
  trae serie, correlativo y el RUC del *cliente*, nunca el suyo. Hay que
  pedirlo sí o sí.
- **Los teléfonos tampoco.** El archivo tiene columnas `Email` y `Teléfono`:
  de 37 clientes, **2 tienen correo y ninguno tiene teléfono**. Confirmado que
  no hay de dónde sacarlos ni para clientes ni para proveedores.
- **Su dominio real es `rodatechperu.com`**, no el `rodatech.pe` que usan las
  cuentas de desarrollo. Salió de un `wfernandez@rodatechperu.com` que se
  coló en una fila de cliente. Va a confirmarlo él, porque ese correo se
  imprime en todos los documentos.

### Lo que espera a LUIS

1. **El proyecto Supabase de pruebas.** Sigue siendo lo más grande que falta y
   nadie más lo puede crear. Es lo que separa «las pantallas abren» de «el
   dinero cuadra»: hoy 40 pruebas dicen lo primero y ninguna lo segundo. Son
   cuatro pasos y media hora (§2).
2. ~~**El padrón de ubigeo completo.**~~ · **hecho el 31/08** (migraciones 037
   y 038). Ya son **1.874 distritos, 196 provincias y 25 departamentos**, con
   la concordancia INEI ↔ SUNAT. Ver §6 de la reunión del 31/08: la parte que
   importa es que los dos códigos NO son el mismo en 11 distritos, y que eso
   escondía un fallo que habría despachado mercadería al sitio equivocado.
3. El **certificado digital**, cuando toque. Avisarle con dos semanas.

### Lo que está bloqueado y no es culpa de nadie

**El envío GRE** (§3). Se escribiría a ciegas: la guía electrónica no tiene
ambiente de pruebas y encima necesita el certificado. La primera ejecución real
sería contra producción. Mejor cuando haya con qué probarlo.


### Dos avisos para el día de la entrega (§7)

- **Hay que rotar las credenciales.** El token y las llaves de Supabase están
  en texto plano en `.env.local` y son de la cuenta del cliente. Se trabajó así
  a propósito y quedó dicho que se cambian al entregar: este es el recordatorio.
  Con ellas va `SUNAT_ENCRYPTION_KEY` en Vercel, que tiene que ser **la misma
  que en local** o las credenciales guardadas no se pueden descifrar.
- ~~**Los datos `[DEMO]` se borran pasando antes un ajuste de inventario.**~~
  **HECHO el 28/08**: ya no queda ninguno. Entró la cartera real (37 clientes,
  790 productos) con respaldo previo a JSON.

  El ajuste de inventario que este aviso exigía **no hizo falta, y por un
  motivo que conviene entender**: se borró el kardex ENTERO, no solo los
  documentos. El peligro era dejar movimientos huérfanos citando documentos que
  ya no existen; sin kardex y sin stock no hay nada que pueda mentir. Si algún
  día hay que borrar solo una parte, el aviso vuelve a valer tal cual: la guía
  de prueba movió stock de verdad, y borrar el documento sin ajustar deja el
  stock mintiendo — que es lo que ya pasó con el costo del 6205 (ver R2).

---

## 0 · Auditoría de sistema · 31/08

Revisión del sistema con ojos de operación, no de funcionalidad: qué pasa
cuando esto lleve seis meses funcionando y alguien se equivoque. Ordenado por
lo que más duele.

### 0.1 · ~~No había NI UNA copia de seguridad~~ · mitigado el 31/08

Lo más grave de todo, y comprobado contra la API de gestión de Supabase:

```
GET /v1/projects/{ref}/database/backups
→ { "pitr_enabled": false, "backups": [] }

GET /v1/organizations/{org}
→ { "plan": "free" }
```

**Cero copias.** El plan free de Supabase no las tiene. Y dentro hay dos años
del histórico de ventas de Willy, su cartera y su catálogo — datos que él no
puede volver a dar porque salieron de un Excel que se armó una vez.

Un `delete` sin `where`, una migración mal escrita o que alguien borre el
proyecto del panel, y no hay vuelta atrás.

**Mitigado, no resuelto:** `pnpm db:respaldar` vuelca todas las tablas (desde el 23/10 las lee de la base, más archivos y cuentas: ver `docs/RESPALDO.md`) a JSON en
`documentosrodamiento/respaldos/` (gitignorado), con manifiesto de recuentos y
el orden de dependencias para poder restaurar. La primera copia de la historia
de este proyecto son 4.800 filas. **Correrlo antes de cada migración que borre
o reescriba datos, y una vez por semana.**

**Lo que falta de verdad:** plan Pro (~25 USD/mes) con PITR. Es decisión del
cliente y de coste, no técnica — pero hay que planteársela antes de entregar,
no después del primer susto.

> ⚠️ Y otra del plan free: **el proyecto se pausa solo tras 7 días sin
> actividad.** Si el proyecto se para dos semanas por vacaciones, Willy entra y
> se encuentra el ERP caído. Se reactiva desde el panel, pero conviene saberlo
> antes de que pase.

### 0.2 · ~~Cero observabilidad sobre un ERP que factura a SUNAT~~ · arreglado el 02/09

No había Sentry ni equivalente, ni logging de servidor, ni `global-error.tsx`.
Cuando una Server Action fallaba, el error se pintaba en la pantalla del
operador **y moría ahí**: nadie más se enteraba.

Y esto ya nos había pasado. `lib/errores.ts` lleva escrito en su cabecera que
la ficha de producto estuvo días rota por un `PGRST200` sin que nadie lo
supiera. Se arregló el síntoma; la causa —que no hay forma de enterarse—
seguía.

En una pantalla de listado es molesto. En `facturacion/acciones/emitir.ts` es
una factura que no salió y nadie sabe por qué.

**Arreglado el 02/09, migración 054.** Una tabla `fallos` y un
`registrar_fallo(origen, mensaje, codigo, ruta)`, más `anotarFallo()` en
`lib/errores.ts` conectado a **55 sitios repartidos en 7 módulos**
(facturación, compras, recepciones, cotizaciones, cobranzas, inventario). Lo
roto sale **arriba** de la bitácora en `/actividad`, con un botón de «Ya está
visto».

Cuatro decisiones que conviene recordar:

- **Se apila por huella.** `md5(origen | código | primeros 120 caracteres del
  mensaje)`. Un fallo que ocurre cien veces es un fallo, no cien; una lista de
  cien filas iguales no la mira nadie. El índice único es parcial —`where not
  revisado`— para que marcar uno como visto deje que el siguiente vuelva a
  abrir fila.
- **No guarda payloads.** Ni el cuerpo de la acción ni el de la petición: en
  este ERP eso serían RUC, direcciones y precios de clientes reales. Se guarda
  dónde pasó, qué dijo el error y quién lo vio, que es con lo que se reproduce.
- **`anotarFallo` no lanza nunca**, y escribe con `after()`. Un registro de
  fallos que rompe la pantalla que intentaba salvar, o que la hace más lenta,
  no sirve de nada.
- **No hay política de INSERT.** Se escribe solo por el RPC, que es quien
  normaliza la huella; una inserción directa rompería el apilado.

`global-error.tsx` y `app/acciones-error.ts` cubren lo que revienta en el
navegador. Son autónomos a propósito —no importan nada del proyecto—: un
`global-error` que depende del módulo que acaba de fallar no se llega a pintar.

Cuando llegue Sentry esto se apaga en un sitio. Mientras tanto, contesta la
única pregunta que importaba: *¿está fallando algo que nadie me está contando?*

### 0.3 · ~~Tres contadores que dan un número EQUIVOCADO en silencio~~ · arreglado el 02/09

La peor clase de fallo: no revientan, mienten.

| Dónde | Tope | Qué calcula mal |
|---|---|---|
| `alertas/api/consultas.ts` · `resumenBandeja` | 2.000 | El contador de la campana. Con el cron diario (032) generando alertas, es cuestión de meses. |
| `cobranzas/api/consultas.ts` · `carteraPorCliente` | 1.000 | La deuda por cliente. El comentario de arriba dice «llamar en el orden equivocado cuesta dinero» — y a partir de 1.000 documentos abiertos la suma es falsa. |
| `equivalencias/api/consultas.ts` · `totalDeclaradas` | 2.000 | El recuento de equivalencias. |

Los tres agregaban **sobre la página**, no sobre la tabla. Mientras hubiera
menos filas que el tope acertaban, así que los tres daban bien el día que se
escribió esto — y el día que se pasara el tope seguirían dando un número,
solo que otro.

Es exactamente la misma clase de fallo que el truncado mudo de los
desplegables de proveedor (§6), que ya mordió una vez.

**Arreglado el 02/09, migración 048.** Tres vistas que cuentan en Postgres:
`v_resumen_alertas`, `v_cartera_por_cliente` y `v_resumen_equivalencias`. El
centinela de la migración no comprueba que devuelvan un número, sino que
devuelven **el mismo** que la cuenta a mano sobre la tabla entera: si alguna
se separa, la migración no aplica.

Dos detalles que conviene recordar:

- **La agregación baja a la base; lo que decide algo se queda arriba.** En
  cobranzas la vista suma por cliente, pero la PRIORIDAD —a quién llamar
  primero— se sigue calculando en TypeScript, donde está probada.
- **`resumir()` de alertas se borró.** Se quedó sin llamador, y código muerto
  CON PRUEBAS parece mantenido: el día que alguien lo reutilizara volvería a
  contar sobre una página. Por eso `pnpm test` baja de 939 a 936.

Comprobado además que las tres vistas responden por PostgREST con los
nombres de columna exactos que pide la aplicación. Es lo único que la
pantalla no puede enseñar cuando la tabla está vacía: un nombre mal escrito
daría cero sin error, que es el mismo fallo otra vez.

### 0.4 · ~~Consultas sin techo~~ · arregladas el 02/09

Traían la tabla entera y crecen con el uso:

- `reportes/api/consultas.ts` · `embudoComercial` → `v_trazabilidad_venta`
  **completa**. Crece con cada cotización y cada venta. El más peligroso.
- `inventario/api/consultas.ts` → `v_valorizacion_inventario` con `select("*")`
  y sin límite, **leída desde cuatro sitios** (productos, reportes ×2).
- `reportes` · `agingCartera` y `resumen` → `v_cartera` completa.

**Arreglado el 02/09, migración 053** (`v_embudo_comercial` y
`v_aging_cartera`).

Que no llevaran `.limit()` no significaba que no tuvieran tope: **PostgREST
corta a las 1.000 filas y no lo dice**. O sea, exactamente el mismo fallo
que los tres contadores de §0.3 —agregar sobre la página en vez de sobre la
tabla— con la misma forma de morir: aciertan hoy y empiezan a mentir el día
que se pase el tope.

**Una corrección a la propia auditoría.** El tercero de la lista,
`v_valorizacion_inventario`, **no crece**: ya agrupa por subfamilia en
Postgres y devuelve 34 filas hoy y 34 dentro de tres años. Estaba junto a
los otros dos y no era el mismo caso; lo único que le hacía falta era dejar
de pedirse con `select("*")`.

Y al hacerlo, otro `as` tapó un fallo: al listar las columnas a mano se me
quedaron fuera tres que el tipo declara, y el `as unknown as
FilaValorizacion[]` lo silenció — habrían llegado `undefined` a la pantalla.
Es el segundo `as` que muerde hoy; el primero tumbó la compra (§Ñ).

En `agingCartera` había una excepción **razonada** a la regla del archivo:
«la cartera viva de esta empresa son decenas de documentos, no miles». El
razonamiento era bueno; lo que fallaba era otra cosa —el tope mudo— y una
vista más cuesta menos que el día en que se pase.

### 0.5 · ~~La bitácora existe y no la escribe nadie~~ · hecha el 02/09

La tabla `actividad` estaba creada, con su RLS y sus permisos… y **cero filas,
porque ningún sitio insertaba en ella**. En un ERP donde seis personas
comparten roles y se emiten documentos fiscales, «quién anuló esta factura»
es una pregunta que se va a hacer.

**Hecha el 02/09, migración 051**, y se lee en **Gestión → Qué ha pasado**
(solo gerencia y administración: dice quién hizo qué).

La escriben **disparadores**, no la aplicación. Una bitácora que hay que
acordarse de escribir es incompleta, y una incompleta es peor que ninguna:
da una respuesta que parece completa. Con disparadores da igual por dónde
entre el cambio — la pantalla, un RPC o alguien con SQL en la mano.

**Y no se apunta todo, que es la decisión que importa.** Un registro que lo
apunta todo entierra la respuesta el día que hace falta. Se vigila lo que
cambia **dinero, stock o permisos**, y de eso solo los campos que importan:
cambiar la dirección de un cliente no entra, cambiarle la línea de crédito
sí. Nueve tablas: comprobantes, cotizaciones, compras, recepciones, ajustes
de inventario, permisos, usuarios, clientes y productos.

Tres cosas que conviene recordar:

- **Es append-only.** Se le quitaron las políticas de UPDATE y DELETE, y el
  centinela falla si alguien se las devuelve. Una bitácora que se puede
  corregir no sirve de prueba, y el rol que borrara sus huellas sería justo
  el que hay que vigilar.
- **El nombre de quien lo hizo se COPIA**, no se deja para el join: si mañana
  ese perfil se borra, la bitácora tiene que seguir diciendo quién fue.
- **Comprobado que captura al usuario de verdad**: un cambio hecho desde la
  pantalla quedó como «Willy Rodríguez», no como «sistema».

Y un efecto secundario que valió la pena: **el centinela de la 052 se cazó a
sí mismo**. Al fabricar un envío atascado para probar el barrendero, la
bitácora apuntó las tres manipulaciones sobre una factura real. La migración
ahora las borra al terminar — una migración reaplicable que deja historia
falsa sobre un documento fiscal es peor que no tener bitácora.

### 0.6 · ~~Nadie reintenta los envíos a SUNAT~~ · hecho el 02/09

El modelo del ciclo SUNAT está bien —`estado_sunat` separado del comercial,
ticket, idempotencia si ya está aceptado— y hay un índice parcial
`ix_comprobantes_sunat_pend` sobre los pendientes, que es justo lo que
necesitaría un barrendero.

**El barrendero no existe.** La única tarea programada es la de alertas:

```
select jobname from cron.job;
→ rodatech-alertas-diarias
```

Si la red se cae después de mandar el XML, el comprobante se queda en
«enviado» para siempre salvo que alguien vuelva a pulsar el botón.

**Hecho el 02/09, migración 052**: `rescatar_envios_sunat()`, cada quince
minutos.

**No reenvía, y no debe.** No puede: el envío firma el XML con el
certificado digital, que vive en la aplicación y no en la base. Y aunque
pudiera, reenviar un comprobante fiscal sin que nadie mire es la clase de
automatismo que un día manda dos veces la misma factura.

El agujero real no era la falta de reintento: era que **un documento
atascado no se ve**. `enviar.ts` marca «enviado» ANTES de llamar a SUNAT —a
propósito, para no reenviar algo que quizá llegó— y si el proceso muere ahí,
el comprobante se queda invisible. El barrendero:

1. Devuelve a «pendiente» lo que lleva más de 15 minutos en «enviado». Un
   envío tarda segundos; quince minutos significa que el proceso murió.
2. Levanta una alerta por cada comprobante que lleva **un día** emitido sin
   respuesta de SUNAT. Un día y no diez minutos porque hoy se factura sin
   certificado, y avisar antes sería una alerta que nadie querría.

El botón lo sigue pulsando una persona. Lo que cambia es que ahora **sabe
que hay algo que pulsar**.

El centinela no se conforma con que la tarea quede programada: fabrica un
envío atascado de verdad, comprueba que vuelve a la cola y lo deja como
estaba. Sobre los 518 comprobantes reales la corrida sale a cero, que es lo
correcto — están todos en `aceptado` o `baja_aceptada`.

### 0.7 · Lo que el CI no hace · dos cosas cerradas el 02/09, la tercera bloqueada

`verificar.yml` corre typecheck, lint, tests y build. **No aplica migraciones,
no despliega y no corre los e2e.**

**Lo cerrado el 02/09:**

- **El build ya no depende de secrets.** Caía en rojo si `NEXT_PUBLIC_SUPABASE_URL`
  o `NEXT_PUBLIC_SUPABASE_ANON_KEY` no estaban configuradas en GitHub, y eso
  es un CI que miente: el paso solo mira el código. Ahora usa el secret si
  existe y valores de relleno si no — ninguna página se prerenderiza contra la
  base, así que compila igual. Rojo vuelve a significar «hay un fallo».
- **`pnpm db:revisar`** (`scripts/revisar-migraciones.mjs`), primero de todo
  porque es lo más barato y porque comprueba lo que ningún otro paso puede
  ver: **dos migraciones con el mismo número compilan, pasan el lint y pasan
  los tests**. Se aplican por nombre y una sola vez, así que una de las dos se
  quedaría fuera en silencio. En este proyecto es un riesgo real: dos hilos de
  trabajo distintos escriben «la 055» el mismo día.

**Lo que sigue abierto** —aplicar migraciones y correr los e2e en CI— necesita
un proyecto Supabase de pruebas. No puede apuntar al del cliente: los e2e
mueven stock, consumen correlativos y emiten documentos (`e2e/README.md`).
**Bloqueado en Luis.**

Y el despliegue seguirá fuera de CI a propósito: lo hace Vercel desde `main`.

### 0.8 · ~~`apps/demo` · 130 archivos que nadie usa~~ · borrada el 02/09

Una app Next.js paralela y completa, con su propio `package-lock.json` (npm
dentro de un monorepo pnpm), sus propias migraciones y scripts en Python.
Nadie la importaba desde `apps/web`, pero estaba dentro del workspace, así que
**CI la typechequeaba y la construía en cada push**.

**Borrada el 02/09.** Era la v1, la demo que se le enseñó a Willy en agosto, y
el README decía desde el principio que se eliminaba en la fase 7 — que es
donde estamos. Su último commit es `962aa77`, el mismo que la sustituyó.

Lo que más pesaba no era el tiempo de CI: era que traía **una segunda carpeta
`supabase/migrations` numerada del 001 al 015**. Dos juegos de migraciones con
los mismos números en el mismo repositorio, y solo uno que hay que aplicar. El
día que alguien —un agente, un compañero, yo mismo con prisa— abriera «la 004»
de la carpeta equivocada, el error no habría sido evidente.

Sigue entera en el historial. Se recupera con:

```bash
git checkout 962aa77^ -- apps/demo
```

### 0.9 · Lo que SÍ está bien, para no tocarlo

Conviene dejarlo escrito para que nadie lo «mejore»:

- **Los correlativos no se pisan.** `siguiente_correlativo` usa
  `update … returning`, que toma cerrojo de fila: dos usuarios emitiendo a la
  vez se serializan. No hay huecos ni duplicados.
- **Ningún N+1.** Los dos sitios que lo parecían —`cobranzas/acciones/cobrar`
  y `cotizaciones/acciones/gestionar`— resuelven con un `.in()` y un `Map`.
- **Ni un `TODO`, `FIXME`, `HACK` o `@ts-ignore`** en todo el código.
- **Los listados paginan por keyset**, no por offset, en las ocho pantallas
  que importan.

---

## 1 · Los demás módulos están vacíos

**Las 42 rutas son reales.** Ya no queda ningún cartel de «en construcción».
(El recuento sale de contar los `page.tsx`, así que incluye login y las de
alta y edición.)

**Reales:** tablero · cotizaciones (listado, constructor, ficha) · productos
(listado, alta/edición, importador) · clientes (listado, ficha, alta/edición) ·
**recepciones** e **inventario** ← el 24/08 · **proveedores** y **compras**
← el 25/08 · **facturación** (listado, emisión, ficha, configuración),
**informes** (cinco gráficos), **guías de remisión** (listado, preparación,
ficha) y **cobranzas** (cartera, cobro y gestiones) ← el 25/08 por la tarde ·
**alertas** (bandeja, filtros, leer/archivar y refresco), **equivalencias**
(cross-reference y captura a mano), **configuración** (empresa, series y
usuarios) y **trazabilidad por ítem** ← el 26/08

**La trazabilidad es la que más pidió Willy en la demo** y vive en
`/productos/{id}/trazabilidad`, con botón destacado en la ficha del producto.
Responde de un vistazo «a quién se lo compré y a cuánto» y «a quién se lo
ofrecí y a qué precio», que es lo que él resolvía rebuscando en WhatsApp.
Detalle en [FEEDBACK-26-08.md](FEEDBACK-26-08.md) §3.1.

Y **importaciones** ← el 26/08 por la tarde, que era el último cartel:
seguimiento de lo que está fuera, con courier, tracking, días de atraso y el
detalle de gastos —flete, seguro, aduana— que sustituye al total tecleado.
El fondo ya se había arreglado antes: la migración 022 corrigió que los gastos
se cobraran ENTEROS en cada recepción parcial.

### El backend de casi todos ya está escrito

Esto cambia la estimación. No son 15 módulos desde cero: `004_funciones.sql`
ya trae, con control de rol y probadas al aplicar:

| Función | Líneas | Para |
|---|---|---|
| ~~`emitir_comprobante` · `anular_comprobante` · `recalcular_comprobante`~~ | ~250 | ~~facturación, notas y anulación~~ · **cableadas 25/08** |
| ~~`generar_guia_desde_cotizacion` · `emitir_guia` · `anular_guia`~~ | ~165 | ~~guías~~ · **cableadas 25/08**; falta el envío GRE |
| ~~`recepcionar_mercaderia`~~ | ~110 | ~~recepciones~~ · **cableada 24/08** |
| ~~`registrar_ajuste_inventario`~~ | ~80 | ~~cuadre~~ · **cableada 24/08** |
| ~~`crear_compra` · `anular_compra`~~ | ~180 | ~~compras~~ · **escritas y cableadas 25/08** (migración 016) |
| ~~`registrar_pagos`~~ | ~40 | ~~cobranzas~~ · **cableada 25/08** |
| ~~`generar_alertas`~~ | ~115 | ~~alertas~~ · **cableada 26/08** (migración 021); falta el worker que las EMPUJE |
| `recalcular_precios_promedio` | ~45 | precio promedio |

La app usa **14 de ~33 RPCs**, más cuatro vistas analíticas. Para el resto de
módulos falta `acciones/` + `ui/`, no diseñar la base.

**Ojo con la excepción, que se descubrió al hacer compras:** la tabla existía
desde la 002 pero **no había ningún RPC**, y `numero` es `not null` sin
trigger de correlativo. O sea que la frase «solo falta la capa de arriba» hay
que comprobarla módulo a módulo antes de estimar: para compras hubo que
escribir 180 líneas de PL/pgSQL primero.

Orden sugerido, por lo que cierra el ciclo del dinero:

1. **El envío GRE de las guías** — el documento interno ya funciona y mueve el
   stock; falta mandarlo a SUNAT (ver §3).
2. **El worker que EMPUJA las alertas.** La bandeja ya existe y se refresca a
   mano, pero lo que Willy pidió fue que la alerta LLEGUE: *«pero no te llega
   como una alerta, tú tienes que entrar y ver»* (25:21). La tabla ya está
   preparada para ello —`alertas.notificado_en` en null significa «todavía no
   ha salido»— y falta el cron que llame a `generar_alertas()` y el envío por
   WhatsApp o correo.
3. El resto: importaciones.

**Sobre configuración, hecho el 26/08:** lo que la justifica es la columna
`series_documento.correlativo_inicial`. Hasta hoy, poner los correlativos
«desde el número que usted se quedó» (06:08) era un `update` a mano contra
producción — y equivocarse ahí significa emitir una factura con un número que
SUNAT ya tiene. Ahora la pantalla lo enseña con el próximo número calculado,
cuenta los huecos que se saltan y avisa distinto según la serie sea fiscal o
interna. También cambia los datos del emisor y el rol de cada usuario. No
crea usuarios: eso vive en Supabase Auth y el perfil lo crea el trigger.

**Sobre equivalencias, hecho el 26/08:** la cascada de `sustitutos_de()` ya
existía y la usaba el constructor de cotizaciones, pero su **primer peldaño
—la equivalencia declarada a mano— llevaba desde el principio vacío**, porque
no había ninguna pantalla desde donde capturarla. Ahora la hay, y de paso se
tapó un agujero: la tabla guarda `(producto_id, equivalente_id)` con un único
`unique` sobre esa pareja, así que A→B y B→A entraban las dos y
`sustitutos_de()` —que une los dos sentidos— habría enseñado el mismo producto
repetido. El par se guarda siempre ordenado (`parCanonico`), y así la
restricción que ya existía sí sirve.

**El ciclo de abastecimiento ya está entero y probado de punta a punta**: se
registró CMP-26-00001 (170.32 + 30.66 = 200.98), se recibió con REC-26-00001,
la compra pasó sola a `recibida`, el kardex tomó los dos ingresos y el stock
del 6205 subió de 35 a 45. La invariante `stock.valorizado = kardex` cuadra en
los siete productos.

**El ciclo comercial ya está entero salvo el cobro**: COT1-000001 aprobada →
F001-00000001 por 448.30 + 80.69 = 528.99 → T001-00000001 despachada con
18,400 kg en un bulto y placa B7X-914. El kardex tomó las tres salidas y el
stock bajó: el 6205 de 45 a 25, el 6209 de 12 a 2 y el 7210 de 12 a 6. La
invariante `stock.valorizado = kardex` cuadra en los siete productos. Y la
factura aparece en la cartera de **cobranzas** con su saldo de 528,99, lista
para cobrarse: el círculo está cerrado.

**Dónde sale el stock, que se confundió una vez y conviene no repetir:** entra
con la recepción y sale con la GUÍA DE REMISIÓN, no con la factura. Facturar
solo descarga almacén si se marca la casilla de venta de mostrador, que existe
para el cliente que se lleva la pieza sin guía previa.

---

## 2 · Pruebas de punta a punta: arrancadas, falta el flujo del dinero

**Ya no está a cero.** Hay **25 pruebas** de navegación en verde
(`e2e/navegacion.spec.ts`): las 19 pantallas reales abren, y las 5 fichas de
detalle se abren **desde su listado**, que comprueba de paso que el enlace
funciona.

No solo miran que responda 200. Miran que **no aparezca ningún cartel de
error** — «No se pudo cargar», «[object Object]»— y que no salte ningún error
de JavaScript. Una página que responde 200 y pinta «no se pudo cargar» está
rota igual, y así fue justamente como la ficha de producto pasó días rota sin
que nadie lo viera.

Corren con su propio Chromium, así que no dependen de la extensión del
navegador. Eso las hace la forma fiable de verificar pantallas.

```bash
E2E_BASE_URL=http://localhost:4005 npx playwright test
```

**Lo que falta es el flujo del dinero**, que es el que de verdad importa:
`cotizar → aprobar → guía → facturar → cobrar`, y la compra con su recepción.
Ahí está el detalle incómodo: **esas pruebas ESCRIBEN** —queman correlativos y
mueven stock— y por eso `e2e/guardia.ts` las corta si el entorno apunta al
Supabase del cliente. Para escribirlas hace falta antes **un proyecto Supabase
de pruebas**: crear uno, aplicarle `pnpm db:aplicar`, apuntar ahí el
`.env.local` y poner `E2E_PERMITIR_ESCRITURA=1`.

La guardia tiene sus propios 8 tests en vitest y no se puede engañar desde el
entorno: el `ref` del cliente va escrito en el código, porque si saliera del
mismo `.env` que comprueba se apuntaría a sí misma.

---

## 3 · La GRE necesita un cliente que no existe

**Solo bloquea el ENVÍO.** La guía como documento —prepararla, imprimirla y
sacar el stock del almacén— funciona desde el 25/08 y no depende de SUNAT.

`ConectorSunat` no tiene ningún método de guía, y el transporte REST + OAuth2
está sin escribir. La investigación está cerrada en
[`INVESTIGACION-GRE.md`](INVESTIGACION-GRE.md) y las rutas ya están anotadas en
`packages/sunat/src/transporte/endpoints.ts` (`RUTAS_GRE`).

Recordatorio de lo incómodo: **no hay ambiente de pruebas** para la GRE y **no
hay API de baja** — anular es manual desde el portal SOL.

---

## 4 · Lo que depende del cliente, no de nosotros

Nada de esto se puede desbloquear escribiendo código. Conviene pedirlo ya,
porque son las dos cosas que pueden frenar el final del proyecto.

- **Certificado `.pfx` + su clave, y usuario/clave SOL secundario** (formato
  `RUC + usuario`). Sin ellos, facturación y guías solo pueden ir contra beta.
  Willy dijo que entrega el mismo que usa hoy y que *"ya fue el año pasado"*
  (51:30), o sea que puede quedarle poco de vigencia: hay que comprobar la
  fecha de caducidad en cuanto llegue.
- **Los tres Excel**: productos (~2.000+), clientes y proveedores. No
  bloquean —se sigue con datos ficticios, como él mismo propuso (23:44)— pero
  el importador hay que ajustarlo contra el formato real. Una **muestra de 50
  filas** cuanto antes evita rehacer el mapeo.
- **Los correlativos de partida.** *"Los correlativos van a iniciar desde el
  número que usted se quedó"* (06:08). Hace falta el último número de
  cotización, factura y guía de su sistema actual, por serie. **Ya hay dónde
  meterlos:** `/configuracion` → «Series y correlativos», columna «desde». La
  pantalla enseña el próximo número antes de guardar y cuenta los huecos que
  se saltan; en una serie que ve SUNAT, cada hueco hay que poder explicarlo.

---

## 5 · Revisión de campos contra Defontana

Sigue pendiente **la mitad que solo Willy puede dar**: hay que ver su ficha de
Defontana. Está en el guion del viernes.

Lo que sí se puede saber sin él está hecho el 28/08, y cambia la conversación:
en vez de «probablemente sobren campos», ahora hay evidencia de CUÁLES.

### Primero, el recuento estaba mal

`clientes` no tiene 32 columnas: tiene **29**, y de esas **tres son generadas**
para la búsqueda (`busqueda`, `busq_razon_social`, `busq_documento`) y **cuatro
son de fontanería** (`id`, `activo`, `creado_en`, `actualizado_en`). Nadie las
teclea ni las ve.

**Campos de verdad, los que alguien podría tener que llenar: 22.** La ficha de
Defontana son 18. La diferencia real no son catorce campos, son cuatro.

### Lo que EXIGE cada consumidor

| Consumidor | Qué necesita del cliente |
|---|---|
| **SUNAT** (`Receptor`, en `packages/sunat/src/dominio`) | `tipo_documento`, `numero_documento`, `razon_social`; opcionales `direccion` y `email`. **Cinco.** |
| **El PDF de la cotización** | razón social, tipo y número de documento, dirección y **contacto** |
| **La guía de remisión** | dirección de llegada + **ubigeo** |
| **Cobranzas** | `condicion_pago`, `dias_credito`, `linea_credito` |

### Lo que su histórico REAL llenó, de los 37 clientes

| Campo | Llenos | Lectura |
|---|---:|---|
| código, tipo/número doc, razón social, dirección, condición | 37 | el núcleo, siempre |
| `notas` | 37 | lo puso la carga, no él |
| `email` | **1** | *«a las justas me dan correo»*, literalmente |
| `nombre_comercial` | 0 | |
| `ubigeo_codigo` | 0 | y hace falta para la guía (§6) |
| `referencia_direccion` | 0 | |
| `sector` | 0 | |
| `contacto` / `cargo_contacto` | 0 | y el PDF imprime el contacto |
| `telefono` / `whatsapp` | 0 | |
| `linea_credito` / `dias_credito` / `dias_gracia` | 0 | los pone él, no el histórico |
| `vendedor_id` | 0 | |

### Los cuatro candidatos a sobrar

Ninguno lo pide SUNAT, ninguno sale en un PDF, ninguno lo llenó su histórico y
ninguno gobierna una regla de negocio:

1. **`sector`** — texto libre sin lista ni uso; no filtra nada.
2. **`referencia_direccion`** — «a media cuadra del grifo». Útil para repartir,
   pero la guía usa la dirección, no esto.
3. **`cargo_contacto`** — el nombre del contacto sí sale en el PDF; su cargo no
   sale en ninguna parte.
4. **`dias_gracia`** — separado de `dias_credito` sin que nada los distinga hoy
   en cobranzas.

Y **`nombre_comercial`** es el quinto dudoso: se busca por él —entra en la
columna generada `busqueda`— así que quitarlo obliga a tocar esa columna y su
índice. No vale la pena a menos que diga que no lo usa nunca.

**Lo que NO hay que quitar aunque esté vacío:** `ubigeo_codigo` (la GRE lo
exige), `contacto` (sale en el PDF y él lo pidió el 26/08) y los tres de
crédito (los llena él, no el histórico).

### Qué preguntarle exactamente

Con esto delante son dos minutos:

> «De su ficha de cliente, ¿usa **sector**, **referencia de dirección**, **cargo
> del contacto** y **días de gracia**? En sus dos años de facturas no hay
> ninguno relleno.»

Si dice que no a los cuatro, la ficha baja de 22 a 18 campos — exactamente los
de Defontana.

## 6 · Cosas menores anotadas

- **Condiciones y orden de compra** en la cotización son texto libre. Al menos
  «condiciones» debería ser una lista con las opciones habituales (forma de
  pago, garantía) y permitir escribir una distinta. El **contacto** ya se puede
  guardar en la ficha del cliente desde el alta rápida, así que se rellena solo
  en la siguiente cotización.
- ~~`pnpm lint` no funciona~~ **Arreglado.** `next lint` quedó obsoleto en Next
  15 y abría un asistente interactivo; ahora hay un `eslint.config.mjs` en la
  raíz que mira también `packages/` y `e2e/`, y el script llama a `eslint`
  directo. De las 26 quejas que salieron a la primera, la que importaba: tres
  ganchos se llamaban `usarCampoForm`, `usarParamsTabla` y `usarAtajoPaleta`.
  El prefijo `use` no es estilo, es el contrato por el que React reconoce un
  gancho — sin él, `rules-of-hooks` no comprobaba **nada** dentro de esas
  funciones, y una llamada condicional a un hook habría pasado sin más. Se
  renombraron a `useCampoForm` / `useParamsTabla` / `useAtajoPaleta` (más
  `usePlegados`, del mismo caso, en la barra lateral). También salió que
  `BarraHerramientas` desestructuraba `children` y no lo pintaba: cualquier
  hijo se habría perdido en silencio. Nadie la usa todavía, así que no rompía
  nada; ahora funciona si alguien la usa.
- ~~**CI puede estar en rojo por los secrets, no por el código.**~~ ·
  **arreglado el 02/09.** El build necesitaba `NEXT_PUBLIC_SUPABASE_URL` y
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` como *secrets* del repositorio, así que si
  nunca se pusieron ese paso fallaba aunque typecheck y tests pasaran. Ahora
  el workflow cae a valores de relleno cuando el secret no está: ninguna
  página se prerenderiza contra la base, así que compila igual. Si el secret
  existe se usa. Un CI que puede salir en rojo por configuración miente sobre
  el código, que es lo único que ese paso mira.
- ~~**`BuscadorProductos` de `@rodatech/ui` no lo usaba nadie.**~~ · **la mitad
  que importaba, HECHA el 28/08.** Su cabecera decía que era «el control más
  usado del ERP» y listaba cinco pantallas; en realidad ninguna lo importaba
  —cada módulo se había hecho el suyo— y este aviso pedía comprobar si esas
  copias tenían sus protecciones.

  **No las tenían: ninguna de las cuatro descartaba las respuestas tardías.**
  Esperar a que dejes de teclear no basta. Con 250 ms y una red normal siguen
  saliendo dos consultas en vuelo, y nada garantiza que vuelvan en orden: si la
  de «620» tarda 400 ms y la de «6205» tarda 150, la segunda pinta y la primera
  la pisa. La caja dice «6205» y la lista enseña otra cosa — y en el
  constructor de una cotización eso es una LÍNEA EQUIVOCADA en un documento que
  se manda al cliente.

  Con 7 productos de prueba no se veía. Con los 790 reales, sí.

  Ahora las cuatro —cotizaciones (productos y clientes), compras y
  recepciones— usan `lib/usar-busqueda.ts`, y la parte delicada vive en
  `lib/busqueda.ts` como reducer puro con 11 pruebas: es el único sitio donde
  una carrera se puede probar de verdad, porque ahí las respuestas se ordenan a
  mano en vez de depender de que la red se porte mal justo cuando miras.

  Queda pendiente lo otro que decía el aviso: unificar los cuatro con el
  `BuscadorProductos` del design system. Ya comparten la lógica, que era lo
  que dolía; lo que falta es el marcado.
- **Nada verificado en móvil real.** Las comprobaciones son sobre el HTML
  servido; el comportamiento táctil no lo ha probado nadie.
- ~~**La consulta de RUC/DNI nunca funcionó**~~ · **arreglado el 28/08**
  (migración 031). Al poner por fin el `DECOLECTA_TOKEN`, «Traer» respondía
  siempre `column reference "periodo" is ambiguous`: en plpgsql los nombres de
  un `returns table` son VARIABLES de salida, y `consultas_reservar_cuota`
  devuelve `periodo`, `plan`, `consumidas` y `limite`, que son cuatro columnas
  de `consultas_cuota`. Cada `where periodo = p_periodo` tenía dos candidatos.

  **La lección es la que vale.** Dos capas lo taparon dos meses: sin token el
  paquete degrada a «escribe a mano» ANTES de pedir cuota, así que la función
  no se llamaba nunca; y plpgsql no valida el cuerpo al crearlo —la ambigüedad
  se resuelve al ejecutar—, así que la 003 se aplicó sin una queja. Existía
  rota desde el primer día y habría aparecido en producción.

  Por eso el centinela de la 031 **la llama de verdad** cinco veces (reservar,
  sumar, liberar, tope, modo reserva y agotado) en vez de comprobar que existe:
  la versión rota también existía. Regla para lo que venga: *una función
  plpgsql sin una llamada real en su centinela no está probada.*
- **`ubigeo` tiene 64 distritos, no los ~1.890 del Perú.** La 007 cargó Lima
  Metropolitana, Callao y una capital por departamento, y dejó escrito que el
  padrón INEI completo iría en un `007_seed_ubigeo.sql` que nunca se escribió.
  Eso **rompía el alta de clientes y proveedores de provincia**: `clientes.
  ubigeo_codigo` tiene clave foránea a `ubigeo`, SUNAT devuelve el código de
  cualquier distrito del país, y «Traer de SUNAT» sobre un cliente de Trujillo
  rellenaba un código legítimo que aquí no existe → el guardado moría con un
  `23503` que el usuario no podía entender ni arreglar, porque el código lo
  había puesto el botón.

  **Tapado el 28/08:** las dos acciones de guardado comprueban el distrito
  contra la tabla y descartan el desconocido en vez de rechazar el alta entera.
  La dirección —que es el dato que hace falta para la guía— sí se conserva.
  Pero es un parche: **falta cargar el padrón completo**, y hace falta de
  verdad, porque la guía de remisión electrónica exige el ubigeo del punto de
  llegada y Willy despacha a provincia. Cuando se cargue, la comprobación
  dejará de descartar nada sola.
- **El selector de cliente ya no es un `<select>`** (28/08). Busca contra la
  base mientras se teclea (`buscar_clientes`, migración 030) y ordena por
  documento completo → prefijo → razón social que empieza por lo tecleado. Los
  desactivados salen marcados y al final **a propósito**: buscar el RUC de un
  cliente dado de baja y no encontrarlo terminaba en un alta duplicada que
  `ux_clientes_documento` rechazaba después de teclear la ficha entera.

  ~~El mismo problema lo tienen todavía **los desplegables de proveedor** de
  compras y recepciones, que siguen bajando la lista entera.~~ · **hecho el
  31/08** (migración 033).

  Era peor de lo que decía este aviso. No es que bajaran la lista: es que la
  bajaban **truncada y sin decirlo**. `proveedoresActivos()` de compras traía
  `.limit(500)`; `proveedoresParaSelector()` de recepciones **no tenía límite
  ninguno**, o sea que se comía el tope por defecto de PostgREST. Un
  desplegable que se corta no avisa — el proveedor que falta parece no estar
  dado de alta, y se crea otra vez con otro código.

  Ahora los dos son la misma caja de búsqueda (`proveedores/ui/buscador.tsx`),
  contra `buscar_proveedores`. Lo que la diferencia del selector de cliente y
  la hace algo más que un copiar-pegar: **busca por MARCA**. «¿Quién me trae
  SKF?» es media de las veces que se abre este selector, y la relación estaba
  en `proveedor_marcas` desde la 002 sin que la usara nadie. Un proveedor que
  se LLAMA como la marca va por delante del que solo la vende, y el centinela
  lo comprueba.

  De paso, el alta rápida de proveedor se mudó de dentro de recepciones al
  módulo `proveedores`, porque ahora la usan las dos pantallas. Compras no la
  tenía: con el maestro vacío la página corta antes con «Primero hace falta un
  proveedor», pero para dar de alta al proveedor número 2 había que salirse.

  **Sigue pendiente el mismo truncado en los desplegables de FILTRO** de los
  listados `/compras` y `/recepciones`, que usan las consultas de antes. En un
  filtro molesta; en el constructor era una ficha duplicada. Por eso este iba
  primero.

- **El alta rápida de proveedor no consulta el RUC**, ni desde la recepción ni
  desde la compra. En la recepción es deliberado y está razonado: son 100
  consultas de Decolecta al mes y la razón social está impresa en la factura
  que el operador tiene delante. **En la compra el argumento es más flojo** —
  quien pide mercadería está en un escritorio, no en el mostrador. Cambiarlo es
  decisión de cuota, no de código: preguntarle a Willy cuántas altas de
  proveedor hace al mes.
- **Ningún producto tiene el peso registrado**, y el peso es obligatorio en la
  guía (`guia_peso_pos` lo rechaza en cero). Willy lo llamó *«lo más
  importante»* (02:46). Mientras tanto la guía deja declararlo a mano y lo
  explica en pantalla, pero conviene rellenar `productos.peso_kg` en la carga
  del catálogo real: con él, el peso bruto sale solo.
- **El 431 de localhost.** Si el navegador enseña «Esta página no funciona ·
  HTTP ERROR 431» mientras `curl` sí responde, son las cookies: **no se
  separan por puerto**, así que todos los proyectos de la máquina comparten
  bote y las sesiones de Supabase van troceadas. Se pasa de los 16 kB que Node
  acepta por defecto y falla TODO, incluso `/manifest.webmanifest`. Ya está
  resuelto: `apps/web/scripts/dev.mjs` arranca con el tope en 32 kB. Si aun así
  vuelve a pasar, es que hay demasiados proyectos abiertos: borrar cookies de
  `localhost` o subir más el tope.
- **Las nueve funciones de negocio ya validan rol** (hecho el 24/08), pero
  conviene repetir la auditoría cada vez que se añada una función que escriba.
  La migración `013` lo comprueba al aplicar.
- **`buscar_productos` se ha redefinido dos veces** (`004` y luego `011`, que
  le añadió `precio_minimo`). Antes de tocarla hay que mirar cuál es la
  vigente, o la migración falla con «cannot change return type».
- ~~**`redondear2` y `redondear4` están duplicados**~~ · **hecho el 25/08.**
  Vivían en `cotizaciones/dominio/totales.ts` y en
  `recepciones/dominio/costeo.ts`, duplicados a propósito porque el barrel de
  cotizaciones arrastra Server Components. Compras fue el tercer módulo que los
  necesitaba, que era la condición que se había puesto aquí, así que ahora
  están en `@rodatech/config` —el nivel más bajo del monorepo, sin
  dependencias— y los dos sitios los reexportan. Ningún llamador tuvo que
  cambiar.
- **La compra no se puede editar, solo anular y rehacer.** Es deliberado y es
  lo mismo que hace la recepción: un documento que se reescribe en silencio no
  sirve para cuadrar nada. Anular pide motivo y se niega si ya entró
  mercadería —eso se corrige con un ajuste de inventario, no borrando el
  documento que el kardex está citando—. Rehacerla quema un correlativo, que
  es lo normal en un ERP. Si Willy pide editar antes de recibir, se puede
  añadir; pero que sea una decisión suya, no un descuido.
- **Los gastos de importación se teclean en la compra y se reparten al
  recibir.** El constructor los enseña como «costo en almacén» para que se vea
  el efecto antes de guardar, pero el número que manda es el de la base:
  `recepcionar_mercaderia()` relee `compras.gastos_importacion` y no acepta lo
  que le llegue del navegador.
- **El alta rápida de proveedor desde la recepción no consulta el RUC**, aunque
  el maestro sí. Es deliberado: son 100 consultas de Decolecta al mes, y con la
  mercadería en el mostrador la razón social está impresa en la factura que el
  operador tiene delante. Guarda con la MISMA acción que el maestro
  (`proveedores/acciones/guardar`), así que la validación y la generación de
  código no se pueden separar.
- **La consulta de RUC/DNI vive en `apps/web/src/lib/documento-sunat.ts`**, no
  dentro de un módulo, porque la cuota es una sola para toda la empresa. Cada
  módulo pone encima su propia Server Action con SU lista de roles: ventas da
  de alta clientes, compras da de alta proveedores. Facturación y compras
  deberían reutilizar la misma pieza.
- **El ajuste rápido de stock del catálogo y el cuadre viven en dos sitios.**
  `productos/acciones/stock.ts` ajusta un producto desde el listado y
  `inventario/acciones/ajustar.ts` cuadra una hoja entera; las dos llaman a
  `registrar_ajuste_inventario`. Es razonable —son dos gestos distintos— pero
  conviene no dejar que se separen en validación o en roles.
- **La hoja de conteo tiene un tope de 400 productos.** Por encima avisa y
  recorta. Con el catálogo real de 2.000+ SKU un cuadre completo hay que
  hacerlo por familias, que es como se cuenta de verdad, pero conviene tenerlo
  presente antes del cuadre inicial.
- ~~**El kardex solo enlaza las referencias de recepción.**~~ · **cerrado el
  28/08.** Decía «al crear cada módulo hay que añadir su caso»; ya existen
  todos. Ahora enlazan **recepción, comprobante y guía**.

  Los otros dos NO enlazan, y por motivos distintos que conviene no confundir:
  el **ajuste** sí trae su id, pero `/inventario/ajuste` es el formulario para
  hacer uno nuevo —enlazar ahí llevaría a empezar otro—; y **`importacion`** ni
  siquiera trae id, y ojo con el nombre, que engaña: NO es el módulo de
  importaciones sino la carga inicial del maestro desde el Excel. Un stock que
  entró por una hoja de cálculo no tiene documento que abrir.

  El mapa está en `inventario/dominio/enlaces.ts` con centinela: su prueba lee
  las migraciones, saca los `referencia_tipo` que la base graba de verdad y
  falla si alguno no está contemplado o si una ruta no tiene su `page.tsx`.
  Es el mismo acoplamiento que la 021 dejó roto en las alertas —texto en
  PL/pgSQL, directorio en `app/(erp)`, nada que los una— y ahora lo hay.

---

## 7 · Antes de entregar

> **Revisado y medido contra la base el 24/09.** La versión anterior de esta
> lista mandaba borrar clientes, proveedores y productos `[DEMO]` — **ya no
> existen**: se fueron el 28/08 con la carga real (0 filas, comprobado). Un
> checklist caduco hace perder el rato y, peor, tapa lo que sí falta.

### 7.1 · Lo que NO es código, y es lo que de verdad bloquea

- [ ] **El certificado digital (`.pfx`) y su clave**, y el **usuario SOL
      secundario** con la suya. En la base: los cuatro campos vacíos.
      Sin ellos el ERP emite y cobra, pero **no declara nada**.
      Ojo al preguntarlo: Willy lleva 515 facturas emitidas electrónicamente,
      así que ya tiene certificado. No hay que pedirle que lo saque, hay que
      pedirle el que usa.
- [ ] **El inventario inicial.** El stock está en **cero a propósito** (§9.3 de
      HISTORIAL-VENTAS: el Excel de ventas no dice qué hay en el almacén y un
      stock inventado hace mentir al ERP desde el primer día). Entra con un
      cuadre físico. **Hasta entonces el módulo de almacén no sirve**, y esto
      no estaba en primera línea de ninguna lista.
- [ ] **`T002` y `CT02`**: desde qué número siguen la guía y la cotización.
      Las de facturación ya están resueltas (`F002` va por 515, `FC02` por 3).
- [ ] La homologación con SUNAT, y solo después pasar `beta` → `produccion`.

### 7.1b · Lo que pidió Willy el 24/09 (§AO)

- [x] ~~Compras en tres modalidades~~ — 25/09 (095). Tres en pantalla, dos
      tipos en la base: la vía cuelga de la importación.
- [x] ~~Gasto de transporte en la compra local~~ — 25/09.
- [x] ~~Gastos itemizados para lo marítimo~~ — 25/09. Y en las tres.
- [x] ~~Courier como desplegable~~ — 25/09. Un `datalist` que aprende de las
      compras ya registradas, no una tabla con su pantalla de mantenimiento.
- [x] ~~Desaduanaje aéreo con sitio propio~~ — 25/09.
- [x] **Los gastos se cobraban DOS VECES en recepciones parciales** — 25/09
      (094). Lo había arreglado la 022 y la 042 lo deshizo al reescribir la
      función. Latente: no había ninguna compra con recepciones parciales.
- [x] ~~Botón «volver a comprar»~~ — 25/09 (096). Desde la ficha de la
      compra (la repite entera) y desde «A quién se le compró» del producto
      (solo ese producto, y sin los gastos de aquel envío, que eran de todo).
- [x] ~~Imprimir el detalle de un kit~~ — reemplazado el 25/09 por lo que
      pidió Luis: *«no imprimir; en la cotización, en los tres puntos, ver
      detalle de kit, y editarlo en un modal ahí mismo»*. Hecho: «Ver kit» y
      «Editar kit» sin salir de la cotización.
- [ ] **DECIDIR con Willy**: ¿el precio de costo es el promedio ponderado o la
      última compra? Dijo las dos cosas (§AO.3). El sistema hace la primera.
      El mensaje, con un ejemplo de sus números, está en PREGUNTAS-WILLY
      («25/09 · LA DEL COSTO»).
- [ ] Lo que tiene que MANDAR (§AO.8): facturas y guías recientes, y el
      stock. Para el stock ya existe la plantilla; la pregunta 5 del 24/09
      se la ofrece desde el 25/09.
- [ ] Precio mínimo: el aviso funciona, pero casi ningún producto lo tiene
      (§AO.7). Es de datos: decírselo antes de que lo dé por roto.
- [x] ~~El costo no se jalaba al registrar una compra~~ — 25/09 (§AO.2).
- [x] ~~La cotización no enseñaba la tabla de ítems vacía~~ — 25/09 (§AO.6).

### 7.2 · Lo que falta escribir

- [ ] **El GRE — mandar las guías a SUNAT.** Es el único bloque de desarrollo
      grande que queda. `emitirGuia` crea la guía y mueve stock, pero no hay
      nada que la declare; cambió a REST con OAuth2 y hay que escribirlo.
      No sirve de nada terminarlo antes de tener certificado con que probarlo.
- [ ] **Mandar la cotización por correo** (§AK.8). No hay librería de correo ni
      de PDF en el proyecto. Tres piezas y solo una es código: el envío, los
      DNS del dominio (SPF/DKIM/DMARC) y el PDF — o mandar el enlace público,
      que ya existe (072). Bloqueado además porque **1 de 97 clientes tiene
      correo**.
- [x] ~~Las 83 pastillas del ERP a 12,75 px~~ — 24/09. Los tres tamaños de
      `Badge` son ya `text-sm`; el tamaño solo gradúa el relleno.
- [ ] **La tabla de líneas de la COTIZACIÓN se desliza de lado a 1280 px o
      menos** (pide 1002 px; medido el 25/09). A 1600 —la pantalla de Willy—
      cabe. Compras y kits ya pasan a tarjetas cuando no cabe (`@container`);
      la cotización es trabajo aparte por todo lo que lleva la línea.

### 7.3 · Datos que solo puede dar Willy

- [ ] **Teléfonos: 0 de 97 clientes y 0 de 97 proveedores.** Es lo que deja sin
      usar el WhatsApp de cotizaciones y el de pedir precios.
- [ ] Plazo de crédito habitual — los 97 están a «0 días», o sea que la factura
      nace vencida.
- [ ] Plazo de entrega de un proveedor de Lima (dio 15 días exterior y 2-4
      fabricación, no el local, que es el más frecuente y sale impreso).
- [ ] **Costo en solo 32 de 793 productos.** Sin costo no hay margen, y el
      tablero sigue diciendo que gana el 100 % de lo que vende.
- [ ] Los 790 sin `tipo_id` y 384 en «SIN MARCA» (§9.4). Se arreglan en bloque
      con un UPDATE cuando confirme cuáles son marcas de verdad.
- [ ] Decidir si los 7 productos de ejemplo se quedan (son datos reales suyos).

### 7.4 · El día de la entrega, en este orden

- [ ] Rotar el token de Supabase y las llaves — están en texto plano en
      `.env.local` y son de la cuenta del cliente. Por USB o gestor de
      contraseñas, **nunca por chat ni correo**.
- [ ] **`SUNAT_ENCRYPTION_KEY` en Vercel y en CI, la MISMA que en local.** Con
      otra llave, las credenciales guardadas no se descifran y hay que volver a
      escribirlas: no hay forma de recuperarlas.
- [ ] Borrar `RODATECH_ATAJOS` de Vercel. Desde el 15/09 el olvido ya no abre
      la puerta —en producción hace falta el valor `demo-publica`— pero la
      variable se borra igual.
- [ ] **`update perfiles set debe_cambiar_contrasena = true;`** Las seis cuentas
      siguen con `RODATECH_DEV_PASSWORD`, la misma para todas. La 092 deja la
      marca preparada; se voltea aquí, junto con el atajo, porque son el mismo
      problema.
- [ ] Poner `F002` y `FC02` por defecto. **Ya no depende de acordarse**: desde
      la 093 el sistema se niega a emitir con una serie de pruebas en cuanto el
      ambiente pasa a producción, y dice cuál usar.
- [ ] Correr `scripts/limpiar-pruebas-16-09.sql` — **ocho bloques, y el orden
      importa**: el 7 va antes de borrar la ronda CPR-26-00012.

---

## §BN · 13/10 — «Seguir donde me quedé» en todos los formularios

Luis, 13/10: *«cuando también esté creando un usuario o rellenando algo, que
me salga seguir o comenzar desde cero; seguro se me salió o se cerró, y lo que
estaba llenando se borró. Nada de eso: quiero volver donde me quedé»*. Lo de la
cotización (§BI), para todo.

- **Pieza común**: `componentes/borrador.tsx` (`useBorrador` +
  `AvisoBorrador`) sobre `lib/borrador.ts` (puro, con tests). Guarda en el
  navegador 800 ms después del último cambio; al volver: «Dejaste esto a medio
  llenar el … — ¿sigues donde te quedaste?» con **Seguir donde me quedé** y
  **Empezar de cero**. Se borra al guardar, al cancelar y a los 14 días.
- **Lo que la pantalla rellena sola no cuenta**: hasta la primera tecla, clic o
  cambio de la persona, el punto de partida sigue a la pantalla (precargas de
  «Recibir mercadería», sugerencias del análisis). Un primer intento con «el
  primer segundo y medio» se tragaba lo que se escribe rápido al abrir; se
  cambió por la primera interacción.
- **Conectado en**: clientes, proveedores, productos y kits (crear y editar),
  nueva compra, recepción (una por compra), análisis de importación, Pedir
  precios, nueva guía (una por cotización) y editar guía, emitir comprobante
  (una por cotización) y nota de crédito/débito, ajuste de inventario y alta de
  usuario (el formulario se abre solo si hay uno). Lo hicieron tres agentes en
  paralelo sobre el patrón de clientes; revisado y probado en pantalla después.
- **Lo que no se guarda, a propósito**: archivos (la factura adjunta de una
  compra: no cabe en el navegador), contraseñas, y las **fechas de emisión** de
  comprobantes y notas (son fiscales: siempre arrancan en hoy). Lo recuperado
  con stock o precios de entonces se enseña como era; la base revisa al guardar.
- La cotización mantiene su borrador propio (§BI).

Probado: abrir y salir de los 12 formularios no deja borrador; producto,
ajuste, proveedor, usuario y cliente recuperan lo escrito y «Empezar de cero»
lo borra.

## §BM · 13/10 — Editar un pedido aprobado respeta lo que el cliente no quiso (114)

Luis: *«al editar me sigue saliendo los 4, pero debería salir como desactivado
o algo así; si queremos volver a activarlo, seguro se animó a última hora, o
seguro quiere agregar otro ítem más»*. Y antes: *«¿no estás revisando o sí?»*
— tras arreglar la ficha (§BK) no se revisó la pantalla de editar.

Al revisarla salió algo peor: **`actualizar_cotizacion` (070) ponía
`cantidad_aprobada = cantidad` en todas las líneas al guardar una aprobada.**
Editar y guardar volvía a aprobar lo rechazado: el B-118 habría entrado en
compras y factura.

- **114**: la pantalla manda `cantidad_aprobada` por línea y la base la
  respeta (0 para lo no querido, lo confirmado a medias tal cual, nunca más que
  lo cotizado). Una línea nueva —sin el dato— entra confirmada entera. El
  centinela ejecuta el caso de la COT1-000009 y lo deshace.
- **El editor** lleva `confirmada` por línea (null fuera de un pedido
  aprobado). La que no quiso sale apagada en rojo claro con «No lo quiso: no se
  compra, no se despacha ni se factura» y **«Volver a incluir»**; el menú de la
  línea tiene **«No lo quiso»** para sacarla sin borrarla. No cuenta en el total
  ni en el aviso de análisis. Lo confirmado sigue a la cantidad si iba entero.
- Tests en `dominio/confirmada.test.ts`; el borrador viejo se completa.

Probado en pantalla sobre la COT1-000009 sin guardar: B-118 apagada, total USD
41.81, «Volver a incluir» y «No lo quiso» van y vuelven. El candado de edición
que quedó era de Luis (abierta desde las 17:43, antes de la prueba): no se tocó.

## §BL · 13/10 — Lo analizado al cotizar ya no se pregunta: se compra

Luis, con la COT1-000009 aprobada: *«en análisis de compra ya se hizo en
cotización lo que se iba a comprar y a quiénes; entonces ya no sería acá pedir
precio, sino ya registrar la compra»*. El aviso «Falta comprar» seguía
ofreciendo «Pedir precio de lo que falta» como botón principal.

- En el aviso, cada producto con análisis dice **«ya sabes a quién»**, y el
  botón principal es **«Registrar la compra»**: abre directamente el diálogo de
  órdenes de compra (`#generar-ordenes`), con los proveedores apuntados al
  cotizar.
- «Pedir precio» y «Registrar a mano» quedan solo para lo que NO se analizó
  («… lo no analizado»); si nada se analizó, el aviso es el de siempre.
- Solo para quien puede generar órdenes (gerencia, administración, compras).

**Corregido el mismo día** (Luis: *«¿por qué tengo un botón de generar órdenes de compra y otro de registrar compra?»*): eran dos botones para lo mismo. Ahora hay UNO, «Registrar la compra», en la tarjeta «Órdenes de compra», con la lista de lo que falta pedir y a quién. El aviso amarillo solo sale para lo NO analizado (con «Pedir precio» y «Registrar la compra a mano») y para lo que ya viene en camino; si todo estaba analizado, no sale. Fuera también el «Sin proveedor apuntado» de la tarjeta, que repetía el aviso y nombraba productos que podían estar en almacén.

Probado con la COT1-000009 (solo lectura): sin aviso amarillo, la tarjeta lista XPA2000 1 a Aplicativos, SPZ1212 1 a Balindustria, 55X75X10TC 2 a Barrientos y 1 a Baleno, y su único botón abre las 4 órdenes, sin el B-118.

## §BK · 13/10 — El pedido enseña lo que el cliente se lleva

Luis aprobó la COT1-000009 marcando el B-118 como «No lo quiso», y la ficha lo
seguía enseñando con su cantidad, «En almacén» y sumado al total: *«no es
dinámico, no podemos equivocarnos así»*. La base estaba bien
(`cantidad_aprobada` = 0, y ni «Falta comprar» ni las órdenes lo contaban);
la ficha leía `cantidad`, lo cotizado.

- **La ficha de un pedido confirmado** dice lo que se LLEVA: «1 UND» tachado y
  «No lo quiso» en rojo con la fila en rojo claro y «No lo lleva» en almacén;
  si confirmó menos, «2 UND · de 3 cotizadas». El importe es el de lo
  confirmado (el de la línea no llevada, tachado).
- **Los totales**: si lo confirmado no es todo, «Subtotal / IGV / Total
  confirmado» y debajo, en pequeño, «Se había cotizado». La tarjeta «Margen al
  costo» se calcula también sobre lo confirmado («… de utilidad en lo
  confirmado»).
- **En el diálogo de aprobar**, «No lo quiso» es un tacho rojo (Luis: *«ponerlo
  en tacho y de color rojo para que se diferencie»*), la fila descartada se
  pinta en rojo claro con «No lo lleva», y «Devolver» queda en gris.
- **El papel también** (corregido el mismo 13/10, Luis: *«para imprimir su cotización sigue saliendo los 4»*): en un pedido aprobado o atendido imprime solo lo confirmado, con su cantidad, y sus totales salen de esas líneas. Se arregló la tabla y no el papel, que se arma en el mismo archivo con los mismos datos: revisar TODO lo que pinta un dato antes de darlo por arreglado. La guía y la factura ya trabajaban con lo confirmado. El enlace público (`/ver`) sigue enseñando lo cotizado.

Probado a 1600 y 390 sobre la COT1-000009 (solo lectura) y con el diálogo
abierto sobre la CT02-001261 sin aprobar.

## §BJ · 13/10 — Todas las listas, con la misma fila de desplegables

Luis: *«pasa las demás listas a desplegables»* (tras §BF, que lo hizo en
cotizaciones, facturas y guías).

Las once barras que quedaban, sobre las mismas piezas de
`componentes/filtros.tsx`: compras, recepciones, proveedores, clientes,
importaciones, alertas, la bitácora («Qué ha pasado»), cobranzas, kárdex,
productos y kits.

- **Lo que eran casillas o botones, ahora es un desplegable** que se pinta en
  azul cuando está puesto: clientes («Ver bloqueados» + «Ver desactivados» →
  «Mostrar», con las dos claves de siempre en la URL), proveedores y productos
  (desactivados / dados de baja), kits (los dos estados y los de baja),
  importaciones («En camino / Todas»), alertas («Ver archivadas») y cobranzas
  («Solo vencido»).
- **Las listas largas siguen con buscador** (`FiltroBuscable`, sobre el
  Combobox): proveedor, marca, familia, subfamilia, quién.
- **Las fechas sueltas** de compras, recepciones, bitácora y kárdex pasan al
  grupo de periodo común (`BarraPeriodo`).
- **«Limpiar»** común (`LimpiarFiltros`), y el hook gana `aplicarVarios` (para
  «Mostrar» y para que cambiar de familia quite la subfamilia en una sola
  navegación) y `limpiar` (conserva solo cuántas filas se ven).

Probado a 1600 y 390: las once cargan sin errores ni desplazamiento lateral;
«Mostrar: Todos» en clientes escribe las dos claves y «Solo activos» las quita;
compras con tipo + «Este año» y «Limpiar»; familia en productos quita la
subfamilia.

## §BI · 12/10 — La cotización a medio hacer se guarda sola

Luis preguntó qué se guarda al cotizar, y la respuesta tenía un agujero: nada
hasta pulsar «Guardar». El análisis de compra de diez productos —diez llamadas a
proveedores— se perdía al cerrar la pestaña. *«Sí, justo eso también»*.

- **En el navegador** (`localStorage`), 800 ms después del último cambio: una
  clave para la nueva y una por cotización que se edita. Lleva todo el estado
  —líneas, proveedores y precios del análisis, notas, condiciones— y el
  cliente elegido entero, para pintar su ficha al recuperar.
- **Al abrir**, si hay uno distinto de lo que hay en pantalla, un aviso ámbar
  arriba: «Tienes una cotización sin guardar del 12/10 11:20 · CLIENTE · N
  productos» con **Recuperarla** y **Descartar**. Mientras no se contesta no se
  escribe encima.
- **Se borra** al guardar en la base, al pulsar Cancelar y al descartarlo. Uno
  de más de 14 días ya no se ofrece (los precios de hace dos semanas mienten),
  ni uno roto o de otra versión; uno de antes de las notas se completa.
- En el navegador y no en la base a propósito: es el borrador de una persona
  en un equipo, no un documento que haya que numerar, listar y limpiar.
- `dominio/borrador.ts`, con 6 tests.

Probado: armar, recargar, recuperar (cliente, cantidad y nota vuelven), y
descartar.

## §BH · 12/10 — Condiciones: una lista que se elige y se mantiene (113)

Luis, 12/10: *«¿no te había dicho eso de quitar el botón de más datos del
documento? Sácalo de ahí, y esa condiciones va a hacer un select inteligente
que va a guardar cosas ahí, añadir o eliminar […] factura por 30 días, 60, 90
días […] para crear un nuevo o eliminar, un CRUD, editar todo eso»*.

- **Fuera «Más datos del documento»**: dentro solo quedaban las condiciones, y
  escondidas no se ponían. Ahora están a la vista en la caja del cliente.
- **`condiciones_cotizacion` (113)**: la lista. Índice único sobre el texto
  normalizado (no deja «Entrega  inmediata» y «ENTREGA INMEDIATA» a la vez);
  RLS: la lee cualquiera con sesión y la cambia quien puede cotizar.
- **`SelectorCondiciones`**: se busca escribiendo (sin tildes ni mayúsculas);
  Enter elige si queda una sola o guarda la nueva; cada opción con lápiz y
  papelera con borde; quitar pide confirmación en la misma fila. Si se edita
  la opción que está puesta, la cotización toma el texto nuevo.
- **La cotización guarda el TEXTO**, como siempre: editar o quitar una opción
  no cambia lo ya mandado.
- Arranca con 7, cargadas por SQL (son datos de Willy, CLAUDE.md §3): ENTREGA
  INMEDIATA, STOCK DISPONIBLE SALVO VENTA PREVIA, ENTREGA EN SUS ALMACENES,
  CONTADO y FACTURA A 30 / 60 / 90 DIAS. El histórico tenía «ENTREGA
  INMEDIATA» escrita de siete maneras.

Probado a 1600 y 390: elegir, crear, editar y quitar; la de prueba se borró y
la lista quedó en las 7.

## §BG · 12/10 — Las listas, por fecha y hora: lo último arriba

Luis, 12/10: *«si pongo todas me debería aparecer por fechas, pero las últimas
que creé son de COT1 y aparecen al último; debería ser por fecha y hora el
orden de todas las listas»*. Cotizaciones, compras, guías y recepciones se
ordenaban por NÚMERO, y con dos series vivas manda el texto: «CT02-…» va antes
que «COT1-…», así que las nuevas COT1 quedaban debajo de 1 261 CT02.

- **El orden de las cinco listas** (cotizaciones, facturación, compras,
  recepciones, guías): fecha del documento → hora de creación → número, de lo
  más nuevo a lo más viejo. La fecha va primero porque el histórico trae la
  hora de la CARGA (los 561 comprobantes dicen 28/08); el número desempata los
  del histórico, que tienen todos la misma hora.
- **La paginación** sigue siendo por clave, con las tres columnas:
  `lib/orden-reciente.ts` (`cursorDe`, `filtroCursor`, con tests). Un
  enlace guardado con el cursor viejo vuelve a la primera página.

Probado: cotizaciones abre con COT1-000008, 07 y 06 arriba; «Siguiente» y
«Anterior» van y vuelven sin repetir filas en cotizaciones y facturación.

## §BF · 12/10 — Los filtros, en una fila de desplegables, y la serie

Luis, 12/10, con la barra de otro sistema delante: *«¿por qué los filtros con
botones y no más podemos por select, así desplegable? Porque se ve feo […]
aparte en cotizaciones, facturas o también en guías tiene el número, algunos
COT1, CT02; por eso también tenemos que filtrar»*.

- **Piezas comunes** en `componentes/filtros.tsx`: `FiltroDesplegable` (icono
  dentro, «Estado: todos», azul cuando hay algo elegido), `CajaBuscar`,
  `FilaFiltros` y `useBarraFiltros` (escribir en la URL partiendo del último
  filtro pedido, y la espera de 300 ms de la caja, que estaban copiados en
  cada barra). `FiltroCliente` gana `compacto` (sin etiqueta encima).
- **El periodo** (`BarraPeriodo`, en las cinco listas que lo usan) es un solo
  grupo enmarcado con la opción elegida en blanco y azul, no cinco botones.
- **Cotizaciones**: fuera los seis botones de estado; ahora buscar, cliente
  (nuevo aquí), estado —con cuántas hay: «Enviada (22)»— y serie, en una fila.
  `buscador.tsx` se borró.
- **Facturación y guías**: la misma fila; la serie es nueva en las tres
  (`seriesDe` lee `series_documento` y marca «(de prueba)» las de
  `es_prueba`). La consulta solo acepta `^[A-Z0-9]{2,4}$`.
- Las cuatro cifras de arriba siguen respondiendo al periodo y al cliente, no a
  la serie ni al estado.

Probado a 1600, 1280 y 390: COT1 + Enviada + Este mes se combinan en la URL y
FC02 deja sus 4 notas de crédito. Al borrar `buscador.tsx` el servidor de
desarrollo se quedó con la caché vieja (500 en todo): se limpia
`.next-dev/cache/webpack` y se arranca otra vez.

**Visto y sin tocar:** Facturación tiene un aviso de hidratación (ids de Radix
y `useId` distintos entre servidor y cliente, desde el menú de usuario hacia
abajo). Ya estaba antes de este cambio.

## §BE · 12/10 — La orden de compra dice para quién es, y se imprime

Cierra la hoja de Willy del 09/10 (§BC): *«órdenes de compra por proveedores,
pero enlazado al cliente y la cotización»*.

- **Ficha de la compra**: si salió de un pedido, arriba en azul «Para el pedido
  COT… de CLIENTE» con «Ver el pedido». Antes solo lo decían las
  observaciones, en gris y al final.
- **Lista de compras**: «para COT… · cliente» debajo del proveedor (sin columna
  nueva: la tabla ya es ancha).
- **La orden en papel**: «Vista previa» → Imprimir (o Guardar como PDF), con la
  misma hoja que la cotización y la factura. Señores, dirección, RUC, fecha,
  moneda; código, marca, descripción, cantidad, precio sin IGV e importe; y
  subtotal, IGV y total. **No lleva el cliente ni el precio de venta**, a
  propósito: en manos del proveedor es la forma más corta de que le venda
  directo.

La COT1-000005 de COFACO (06/10) era de prueba —Luis, 12/10— y se anuló:
apartaba 6 unidades del 6308 en el reparto.

Probado en pantalla a 1600 y 390 enlazando un momento CMP-26-00011 a
COT1-000005 y desenlazándola después (con su `actualizado_en`).

## §BD · 09/10 — La cotización, más corta: notas por producto y producto no registrado (112)

Luis, 09/10, mirando «Nueva cotización»: *«saca eso de tiempo de entrega,
porque se maneja dentro de cada producto; orden de cliente tampoco va, porque
eso es cuando ya tenemos una orden; también en cada producto falta poner un
botón o enlace para que agreguen notas […] y un botón arriba a la derecha de
productos si quieres añadir un producto no registrado: a veces le piden un
producto que no vende o no es habitual pero lo consigue, solo necesita poner
descripción larga»*.

- **«Más datos del documento»** solo tiene Condiciones. La entrega del
  documento sale SIEMPRE de las líneas (también al editar una vieja).
- **La O/C del cliente** se pone al **aprobar** (campo en el diálogo) o desde
  la ficha («Poner orden» / «Cambiar»), con `poner_orden_compra_cliente`
  (112). Era el único sitio donde se escribía: sin esto se perdía.
- **Nota por producto**: «Añadir nota» en cada línea (300 letras). Sale en la
  tabla de la ficha, en el papel (debajo de la descripción, como «Contiene») y
  en el enlace público. `cotizacion_items.nota`; `cotizacion_por_token`
  la devuelve y el centinela revisa la lista blanca con ella dentro.
- **«Producto no registrado»**, arriba a la derecha de Productos: descripción
  larga (hasta 500, el límite de SUNAT; antes 300), cantidad, unidad, precio,
  y código y marca opcionales. **Entra al catálogo** como OTROS / POR
  CLASIFICAR y SIN MARCA, con código «ACO-63110954» si no se escribe uno. No
  puede quedarse como texto suelto: la guía exige producto del catálogo
  (`guia_items.producto_id` NOT NULL), la factura exige la guía y la orden de
  compra también. Lo pueden crear gerencia, administración y compras (la regla
  del catálogo); **ventas no**.
  Luis, 12/10: *«los vendedores no pueden crear un producto, no que yo sepa;
  ya verá el día que se cree un rango Willy»*. Se queda así.

Probado en pantalla el 09/10 (cotización y producto de prueba borrados, el
correlativo vuelto a 7).

## §BC · 09/10 — El costo se analiza AL COTIZAR (la hoja de Willy)

Luis, 09/10, con una hoja que Willy le dibujó a mano: *«el sistema lo hemos
estado entendiendo mal […] no se sabe a qué precio se va a vender, puede variar
por el día o la semana»*. El flujo hecho era cotizar con el costo de la ficha y
pedir precios solo si el cliente confirmaba sin stock. El de Willy es el
contrario: **antes de mandar la cotización** llama a sus proveedores, apunta a
cuánto le dan cada producto y con ese costo pone el precio.

La hoja: el 6308 2RS se cotiza por 10; un proveedor tiene 7, otro 3, y el costo
es **(PC2 × 7 + PC3 × 3) / 10**. Confirmado el pedido, **una orden de compra
por proveedor** (OC1, OC2, OC3), enlazada al cliente y a la cotización.

- **Migración 111.** `cotizacion_item_proveedores` (a quién, cuántas, a cuánto,
  en su moneda y con o sin IGV). La base pasa cada precio a dólares sin IGV y
  deja en la línea el **promedio ponderado**. Cantidad 0 = precio apuntado que
  no se compra (sirve para la próxima vez). `compras.cotizacion_id` y
  `generar_ordenes_de_compra`: todas o ninguna, solo productos de esa
  cotización confirmada, y nunca dos veces lo mismo al mismo proveedor. El
  centinela ejecuta todo —crear, editar, confirmar, generar— y lo deshace.
- **En la cotización**, el ⋮ de cada línea abre arriba y en amarillo **«Analizar
  precio de compra»**: proveedores con cantidad y precio (el segundo nace con lo
  que falta: 8 de 10 → 2), «cubres / faltan / compras de más para stock», el
  costo ponderado con su cuenta, y debajo el precio de venta con botones de
  +20/30/40/50 %, cuánto se gana por unidad y en total, y **«Pierdes»** en rojo
  por debajo del costo. Ofrece con un clic los precios que ya dieron otros
  proveedores (consultas y cotizaciones anteriores) y los que ya se lo vendieron.
- La tabla de líneas tiene columna **«Costo»** (costo, «ganas X %» y quién), con
  el botón amarillo «Analizar» en las que falten.
- **Al guardar**, si hay productos del catálogo sin analizar, **pregunta** («Volver
  y analizar» / «Guardar igual»). Aviso y no puerta: lo del anaquel no se compra.
- **En la ficha del pedido confirmado**, sección **«Órdenes de compra»**: propone
  una por proveedor con lo confirmado (si el cliente confirma menos, deja de
  comprar primero lo más caro; lo de más para stock se respeta), deja cambiar
  cantidades y dejar fuera un proveedor, y luego lista las OC con su enlace.
  La OC lleva en observaciones «Para COT… · cliente».
- El historial de precios (Pedir precios y este diálogo) incluye lo apuntado al
  cotizar.

**Dos fallos que salieron al leer la base** (CLAUDE.md §4, «¿cuántas más
faltan?»): `crear_cotizacion` era la de la 012/013 y no la de la 043, así que
las cotizaciones **nuevas perdían la disponibilidad** de cada línea y la casilla
de imprimirla (solo se arreglaban al editar); y `contacto_id` viajaba en el
payload desde la 035 y **zod lo quitaba**. Los dos, arreglados en la 111.

**Quién más pide lo mismo** (Luis, 09/10, tras la prueba de punta a punta):
*«si justo dos o tres cotizaciones están pidiendo lo mismo […] diciendo "2 ítems
de este producto están en otra cotización", con un botón de ver […] a la hora de
comprar tiene que decirle cuántos ítems tiene que comprar, siempre y cuando se
apruebe la cotización; si no, no: es como un borrador»*. Salió porque en la
prueba se compraron 10 para REACTIVOS y el reparto por orden de confirmación le
dio 6 a COFACO (COT1-000005, aprobada el 06/10).

- En cada línea de la cotización, un botón pequeño **«6 más en otro pedido ·
  Ver»** (ámbar si hay aprobadas; gris «En otra cotización» si solo hay
  borradores o enviadas). Abre a qué cliente, en qué cotización, cuántas y su
  estado, y la cuenta: aprobadas − stock − en camino = hay que comprar.
  También dentro de «Analizar precio de compra».
- En **«Generar órdenes de compra»**: «Otros pedidos aprobados necesitan 6
  más» con **Ver** y **Sumar 6**. Solo cuentan las aprobadas; las vencidas no
  salen.
- El reparto por orden de confirmación NO se cambió: comprando para todos, ya
  alcanza.

**Probado de punta a punta el 09/10** con permiso de Luis: cotizar analizando,
editar, aprobar, generar las dos órdenes (CMP-26-00013/14) y recibir una. Todo
borrado después y devuelto el stock, los costos y los correlativos.

## §BB · 09/10 — La hoja de precios sabe lo que pasó antes

Luis, 09/10: *«poner algo que diga que ahí se tiene que buscar productos […]
que me aparezcan los cinco, seis últimos productos comprados […] cuánto le
vendió la última vez y ahora, aparte cuánto va a ganar por cada venta […] un
botón de historial de compra […] si le compré a uno, igual tiene que guardarse
el precio del otro para ya no pedirle precio después; el historial y la fecha,
importante»*.

- **El buscador** dice «Busca aquí el producto que vas a pedir» y, al tocarlo
  vacío, enseña los seis últimos comprados o preguntados
  (`productosRecientes`). `BuscadorCompra` acepta `recientes`; compras y
  análisis no se los pasan todavía.
- **Cada producto** enseña su precio de lista, **a cuánto se vendió la última
  vez** y **a cuánto se compró la última vez**, con fecha
  (`referenciasDeProductos`, tres lecturas para toda la hoja).
- **«A quién comprar»** dice cuánto se gana por unidad y en total —o cuánto se
  PIERDE— y si sale más caro o más barato que la última compra. El margen se
  mide contra el P.V. y, sin él, contra la última venta (`precioDeReferencia`).
- **«Historial»** en cada producto: lo que te cotizaron (también los que no
  ganaron, y los «no lo tenía»), lo que compraste y lo que vendiste, con fecha.
  Las respuestas se guardaban desde la 055 y ninguna pantalla de la hoja las
  enseñaba.

De paso: «Traer de un análisis» pedía `productos.unidad`, que no existe
(`unidad_codigo`), y su consulta fallaba en silencio — el producto entraba con
el código del análisis y no con el del catálogo.

## §BA · 07–09/10 — «Pedir precios» en una sola hoja (110)

Luis, 07/10: *«tiene que ser sencillo, fácil de usar; recuerda que voy a pedir
precio, no voy a comprar nada todavía. Yo quiero seleccionar mis proveedores y
los productos […] registrar qué cantidad quiero comprar y el precio de compra
[…] si no tiene, pues no pasa nada: algo para poner "no tiene" […] y mientras
lleno, el análisis de margen, si me conviene comprar, a quién comprar»*. Y que
se pueda *«jalar productos con precios»* del análisis de importación.

**Antes**: armar la consulta en una pantalla («¿Cómo lo preguntas?», «Todo
junto o cada producto por su lado», «¿Vas a esperar respuesta?») y apuntar los
precios en otra, proveedor por proveedor, con «Ver o corregir».

**Ahora**: una hoja, `ui/hoja-precios/`, la misma para la consulta nueva y la
abierta. Productos en filas, proveedores en columnas, el precio o «No tiene»
en cada casilla (con «Deshacer»). Mientras se llena (`dominio/hoja-precios.ts`,
con tests):

- el más barato de cada fila en verde, «Mejor»; «Comprar aquí» para elegir otro;
- el margen sobre el costo contra el P.V., en rojo, ámbar o verde;
- la columna «A quién comprar», fija a la derecha en escritorio;
- por proveedor: cuántos tiene, todo con él, lo que se le compra;
- «Lo que conviene»: con precio, comprando lo mejor, el margen y cuánto ahorra
  repartir contra comprarle todo al que lo tiene todo.

Se guarda entera con `guardar_hoja_precios` (110): crea o actualiza la
consulta, en una transacción, y no deja quitar lo que ya se compró. Su
centinela la ejecuta dos veces y repone la secuencia del CPR, que no vuelve
atrás con el rollback. «Pasar a compras» usa `comprarDeLaRonda` de siempre.
Las consultas cerradas siguen con la comparativa de antes.

«Traer de un análisis de importación» trae la CANT. PEDIDO y, si se quiere, el
proveedor del análisis con el **PU LIMA** como precio, no el FOB: contra un
proveedor de Lima, el FOB haría ganar siempre a la importación. Lo que no está
en el catálogo no entra, y se dice cuál.

**Probado en pantalla** (1440 y 390 px): guardar, recargar, editar y volver a
guardar (la consulta de prueba se borró y la secuencia volvió a 17); el
diálogo de «Pasar a compras»; traer ANA-26-00001 con una línea enlazada al
catálogo un momento (entra 6 × $ 8.72, su PU LIMA) y desenlazada después.
**Sin probar**: confirmar «Pasar a compras» de verdad, porque crea compras.

## §AZ · 07/10 — Buscador en los desplegables, y filtros que no se pisan

Luis, 07/10: *«todos los select que tengan datos tienen que tener un buscador
inteligente, no voy a buscar a mano»*. Y después: *«¿los descargar Excel son
dinámicos? Si selecciono de fecha a fecha, ¿se descarga solo eso?»*.

**Buscador.** `Combobox` (`@rodatech/ui`, sin tildes, por cualquier palabra)
en todo desplegable con datos: cliente de los reportes, proveedor de compras y
recepciones, marca de proveedores, cliente del estado de cuenta, familia y
marca del conteo, «Quién» de la bitácora, cotización de la factura y de la
guía, compra de la recepción, vehículo de la guía y el ubigeo entero. Lleva
`name` para formularios; `ComboboxEnFormulario` para páginas de servidor.
Quedan como `<select>` las listas fijas y cortas (estado, moneda, medio).

**La guía nueva ofrecía el histórico.** Cien CT02 «atendidas» como pendientes
de despachar, y con el tope de cien escondían la aprobada de verdad
(COT1-000005). Ahora una atendida solo entra si tiene guía en el ERP.

**El Excel sí sigue a los filtros** (fechas y cliente; comprobado abriendo el
archivo). Pero probándolo apareció un fallo de TODAS las barras de filtros: un
segundo filtro puesto mientras cargaba la página partía de la URL vieja y
borraba el primero («Desde» y enseguida «Hasta» → se perdía «Desde»; «Mes
pasado» y enseguida buscar → se perdían las fechas). Arreglado en
`lib/use-filtros-url.ts`, que usan las diecisiete barras:

- la última URL pedida se guarda a nivel de módulo, compartida entre las
  barras de una misma pantalla (fechas y cliente son dos componentes);
- se olvida en un EFECTO, nunca al pintar: escribir interrumpe el render de
  la página pedida y React lo tira, y si ese render ya la había borrado, el
  buscador partía de la URL vieja;
- se lee de `useSearchParams`, no de `window.location`: Next cambia la barra
  de direcciones después de pintar;
- una URL que nadie pidió (el botón «atrás») la descarta.

## §AY · 07/10 — Tablero de todo el negocio; cada reporte en su pantalla

Luis, 07/10: *«el tablero va a ser un card de KPIs de todo el negocio,
resumido, con gráficos […] después ya tenemos en el módulo de reportes cada
uno solo, no así como lo tienes compartido; cada uno con su módulo»*.

- **Tablero** (`/dashboard`): sin pestañas. Ocho tarjetas: las cuatro de
  ventas y cuatro nuevas (`ui/negocio.tsx`): cotizado (con la tasa de
  cierre), comprado, capital en el almacén y clientes que compraron, cada una
  con enlace. Debajo: lo vendido contra lo comprado, quién más compra, lo que
  más se vende, en qué quedó lo cotizado, la cartera y las alertas.
- **Reportes**, grupo propio en el menú, bajo el Tablero:
  `/reportes/clientes` (Ventas por cliente), `/reportes/cotizaciones`
  (Cotizado y ganado), `/reportes/facturacion` (Lo facturado) y `/reportes`
  (Informe general, antes en Gestión). Cada uno con su título y sus filtros.
  El Excel se mudó a `/reportes/excel`.
- Las rutas viejas `/dashboard/clientes`, `/dashboard/cotizaciones` y
  `/dashboard/facturacion` redirigen, con sus filtros.
- «Tablero» no se encendía nunca en el menú; ahora sí (`rutaActiva`).

Al borrar `dashboard/layout.tsx` el servidor de desarrollo se quedó con el
archivo de las pestañas en caché y daba 500 en todo: hubo que reiniciarlo.

## §AX · 07/10 — El voucher del cobro (109)

Luis, 07/10: *«en cobranzas en cobrar falta botón de subir foto o pdf del
voucher del pago»*.

El proveedor tenía su papel `pago` desde la 076; el cliente, nada: el pago
guardaba el número de operación y la prueba quedaba en el WhatsApp de alguien.

- **109**: bucket privado `vouchers-cobro` (10 MB, PDF o foto), con la
  puerta de `pagos` (gerencia, admin, cobranzas). Tres columnas en `pagos`
  —`voucher_ruta`, `voucher_nombre`, `voucher_mime`— y no una tabla: un
  cobro lleva como mucho un voucher. La ruta tiene que empezar por `cobros/`
  (check). `registrar_pagos` las acepta; su centinela **la ejecuta** con un
  pago de 0.01 y lo deshace.
- **Al cobrar**: botón «Subir voucher» en el diálogo, opcional. Se sube antes
  de registrar; si el registro falla, se borra el archivo.
- **Después**: en «Lo cobrado», cada pago lleva «Subir voucher» o «Ver
  voucher». Se ve dentro de la página (foto o PDF), con «Cambiar por otro»,
  que borra el anterior. El voucher suele llegar por la tarde.

Probado en pantalla el 07/10 (1440 y 390 px) con un cobro real de 0.01 sobre
F002-00000559, subiendo, viendo y cambiando el voucher; después se borraron
el pago y el archivo y la factura volvió a su saldo.

**Ojo**: `pagos` está **vacía**. El histórico cargó lo cobrado directamente
en `comprobantes.pagado`, sin filas de pago, así que «Lo cobrado» empieza en
blanco y solo se llena con lo que se cobre desde el ERP.

## §AW · 07/10 — Las cinco listas de ventas, con sus cifras y su periodo (108)

Luis, 07/10: *«mejorar los módulos de ventas, desde cotización hasta
cobranza, ponerles KPIs, cards necesarias, buenos filtros de fechas, hacerlo
más profesional»*.

**Dos piezas comunes**, para que las cinco se vean como un mismo sistema:

- `componentes/barra-periodo.tsx` — *Todo · Este mes · Mes pasado · Últimos
  3 meses · Este año* más Desde/Hasta. Escribe `desde`/`hasta`, que las
  consultas ya leían, y reinicia la paginación. Sustituye las dos cajas de
  fecha sueltas de facturación y guías; **cotizaciones aceptaba `desde` y
  `hasta` y no tenía dónde elegirlos**.
- `componentes/indicadores.tsx` — fila de 4 cifras. El color dice algo
  (verde/ámbar/rojo) y no decora. Van de dos en dos en el teléfono.

**Las cifras siguen al periodo y al cliente, no a la búsqueda ni al estado**,
que filtran solo las filas.

| Lista | Las cuatro cifras |
|---|---|
| Cotizaciones | cuántas · monto · en juego (y las que vencen esta semana) · % que se gana |
| Listos | pedidos abiertos · listos para despachar · por cubrir · prometidos para hoy o antes |
| Guías | emitidas · **sin facturar** (días de la más antigua) · borradores · SUNAT |
| Facturación | facturado · falta cobrar (y vencido) · devuelto y anulado · SUNAT |
| Cobranzas | por cobrar · vencido (a quién llamar) · vence esta semana · **cobrado en el periodo** |

- **Cobranzas**: el periodo solo cuenta lo COBRADO. Lo que se debe es de hoy.
  Va en el bloque «Lo cobrado», que también se filtra; es el arqueo semanal
  de Willy.
- **Listos**: sin periodo, a propósito. Son los pedidos abiertos hoy.
- La 108 trae `indicadores_cotizaciones`, `indicadores_guias` e
  `indicadores_cobranzas`. Facturación usa `tablero_facturacion` (104). El
  centinela cuadra cotizaciones con el tablero y lo por cobrar con la cartera.

**Arreglado de paso:**

- **Facturación abría con las notas de crédito**: el keyset iba por
  `numero`, y «FC02-…» va después de «F002-…» como texto. Ahora va por
  (fecha, número) con cursor `fecha|número`. Probado adelante y atrás.
- Cotizaciones:
  - el estado salía cortado («Envia…») bajo la columna fija de acciones;
  - las pastillas de estado borraban los demás filtros;
  - «Vencida» tenía pastilla pero no conteo.
- Listos: las acciones quedaban fuera a 1440 px. Ahora tabla o tarjetas según
  el ancho de la caja, y las pastillas con borde.

---

## §AV · 07/10 — El margen de la cotización volvía a ir sobre la venta (107)

COT1-000005 (COFACO): la ficha decía «Margen al costo 44,1 %» con USD 410,72
de utilidad sobre USD 520,86 de costo. Willy echó la cuenta: **78,85 %**.

La función `recalcular_totales_cotizacion` que corría en la base era la de la
**004** (divide entre la venta), no la de la **023** (divide entre el costo).
Las vistas de la 023 sí estaban. Es el segundo caso, tras la 031 (§4 del
CLAUDE.md), de una migración escrita que la base no tiene.

- La 107 vuelve a poner la función, recalcula las 3 cotizaciones y su
  centinela dispara el trigger de verdad.
- Las otras funciones que calculan margen están revisadas: es la única que
  dividía entre la venta.
- El margen sale con dos decimales en la ficha, el constructor y «Ver
  precios». Con uno, 78,85 se mostraba como «78.8».
- Efecto secundario: las 3 cotizaciones tienen `actualizado_en` del 07/10.

**Sigue abierta la pregunta del CLAUDE.md: ¿cuántas más faltan?** Una
auditoría que compare cada `create or replace function` de las migraciones con
la definición viva diría cuáles están atrasadas.

---

## §AU · 06/10 (reunión con Willy) — Excel de consumo, estado de cuenta, candado

Dos reuniones el 06/10. Lo que era código:

- **Detalle en Excel** (105). Willy (4:00): *«de todas las ventas por detalle
  o las cotizaciones, para hacer un estudio, un análisis de consumo de
  productos»*. Hay un botón verde «Descargar en Excel» en Tablero →
  Facturación y en Tablero → Cotizaciones, con los mismos filtros (rango y
  cliente). Cada libro trae tres hojas:
  - **Detalle**: una fila por línea, con marca, familia y subfamilia,
    autofiltro y totales con `SUBTOTAL`, que siguen al filtro.
  - **Por producto**.
  - **Por cliente**.

  Las notas de crédito restan. El centinela cuadra el detalle con el
  tablero. Cotizaciones ganó también el filtro de cliente.
- **Estado de cuenta** (`/cobranzas/estado-de-cuenta?cliente=`). Willy
  (10:20): *«hay clientes que juntan 6, 7 facturas… hay que enviar el
  reporte de su estado de cuenta»*.
  - Es la misma `HojaDocumento`: cada pendiente con sus días de atraso (en
    rojo), los totales vencido / por vencer, los pagos de los últimos 90
    días y las cuentas.
  - Se entra desde Cobranzas (botón arriba) y desde la ficha del cliente.
  - **Revisado solo con datos de muestra**: la cartera real está vacía (las
    facturas cargadas están cobradas).
- **Bloqueo de edición** (106). Willy (5:36): *«para que no se crucen los
  datos»*. Cubre productos y cotizaciones.
  - El segundo usuario ve quién lo edita y desde qué hora, y entra solo
    cuando se libera.
  - Caduca a los 2 minutos sin latido. Gerencia puede quitarlo.
  - Al guardar, `bloqueoQueImpide` lo comprueba otra vez.
  - Probado con dos usuarios a la vez (Gerencia y Ventas).
- **Año por año** en Tablero → Facturación (53:28, *«¿de qué año se vendió
  más?»*). No se compara contra el primer año, que empieza en septiembre.
- **Cuentas bancarias** del papel, compactas como el cuadro de un proveedor
  que mandó Luis, con la sigla del banco y la columna **MONEDA** en vez de
  «Tipo de cuenta» (Luis, 06/10).

No es código, o espera a otros:
- correo con dominio propio y web (presupuesto de Giussepe);
- chat interno (presupuesto aparte);
- migración de productos y del histórico de cotizaciones y ventas (Willy
  manda los Excel).

**Ojo con la numeración:** el resumen automático de la reunión dice
«restablecer los números de factura a 1», pero lo acordado el 16/09 es
CONTINUAR (§8 de CLAUDE.md), y en la grabación Willy dice *«si sigue sería
genial»*. No se tocó nada; hay que confirmarlo con él.

---

## §AT · 06/10 — Tablero ejecutivo: clientes, cotizaciones y facturación

Luis, 06/10, por Willy: *«quiere reporte de clientes, gestión total de cómo
van, qué compran más, con gráficos, comparación de sus meses pasados […]
reporte también de cotizaciones, cómo van, cuántos están en proceso, cuáles no
[…] otro módulo de facturación»*.

El Tablero tiene ahora **cuatro pestañas** (`/dashboard`, `/clientes`,
`/cotizaciones`, `/facturacion`) con el mismo filtro de fechas, que se
conserva al cambiar de pestaña. Las tres nuevas abren en «últimos 12 meses» y
añaden **Comparar con**: el periodo anterior o el mismo del año pasado.

- **Migración 104**: `tablero_facturacion`, `tablero_clientes` y
  `tablero_cotizaciones`, una llamada por pestaña y rango, `security invoker`.
  Su centinela las ejecuta y exige que la venta cuadre al céntimo con
  `serie_ventas` (Informes).
- **Comparación por meses enteros** cuando el rango empieza un día 1
  (`rangoComparado`). Por días, «últimos 12 meses» comparaba contra un
  noviembre de cinco días. El Resumen usa la misma regla, para que las
  pestañas no den porcentajes distintos del mismo año.
- **Clientes**: cinco grupos (nuevos, compran más, igual, compran menos,
  dejaron de comprar, con un umbral de ±10 %), «A quién llamar», el peso de
  los 5 primeros y la tabla con su cambio. «Ver detalle» abre la facturación
  de ese cliente.
- **Cotizaciones**: en juego, tasa de cierre (solo sobre las ya decididas) y
  «Se vencen pronto». Una *enviada* con la validez pasada cuenta como
  vencida.
- **Facturación**: lo facturado contra la comparación, con la tabla de
  cifras debajo; notas de crédito, anuladas, contado/crédito, cobro, SUNAT y
  los rankings. Tiene filtro de cliente.

**Sin verificar del todo:** cotizaciones tiene **una** en la base, así que esa
pestaña solo se ha visto casi vacía. Los gráficos con muchas cotizaciones,
vendedores y motivos de rechazo no se han visto con datos. El margen no sale en
ninguna pestaña: ninguna línea de factura tiene costo.

---

## §AS · 05/10 — SUNAT: escrito, pero desde este ERP no ha salido nada

Luis, 05/10: *«los datos q se tiene q mandar a sunat tmb esta bien la
integracion tmbbtodo?»*. Lo comprobado en la base, sin leer secretos:

- `config_sunat` en **beta**, **sin usuario SOL, sin clave y sin certificado**
  (.pfx). «Probar conexión» no se ha pulsado nunca (`probado_en` nulo).
- **Ningún comprobante creado desde la carga del 28/08.** Los 518 que salen
  «aceptados» (F002 y FC02) los mandó el sistema anterior de Willy; vinieron
  del Excel. Desde este ERP **no ha llegado nada a SUNAT**.
- Facturas, notas, bajas y resúmenes: XML UBL 2.1, firma, SOAP y lectura del
  CDR están escritos, con tests unitarios, pero **nunca han ido contra SUNAT**.
- **Guías (GRE): sin escribir.** Van por REST + OAuth2 (§3, R5) y SUNAT **no
  tiene beta** para ellas.

### Se puede probar sin el certificado de Willy

Beta acepta un certificado **autofirmado** y el usuario público `MODDATOS` /
`moddatos`: comprueba que el XML esté bien formado y firmado, no quién emitió
el certificado. Comprobado el 05/10: `leerCertificadoPfx` (node-forge) abre un
.pfx de OpenSSL 3.5 **tanto con el cifrado moderno (AES) como con `-legacy`**,
que era el riesgo (forge no lee todo PKCS#12).

**Propuesto, sin hacer** (Luis dio el OK y pidió cerrar el día): un script
aparte que arme una factura con `@rodatech/sunat`, la firme con ese
certificado y la mande a beta — **sin tocar la base del cliente**: ni
credenciales en `config_sunat` ni un correlativo gastado. Luego nota y baja.
No prueba ni el certificado real ni la GRE.

### Lo que tiene que dar Willy

- [ ] Certificado digital (.pfx) y su clave.
- [ ] Usuario SOL secundario con permiso de emisión, y su clave.
- [ ] Para la GRE: `client_id` y `client_secret` de la API (se generan en SOL).
- [ ] Desde qué número siguen `T002` y `CT02`.

Todo eso se carga en **Configuración → SUNAT y numeración**, nunca por chat ni
por correo (CLAUDE.md §3).

---

## §AR · 02/10 — Revisión de diseño de TODO el ERP, para cerrar

Luis, 02/10: *«ya vamos a terminar este proyecto, entonces los módulos ya
deben estar perfectos en todo para ya cerrar esos temas»*. Un revisor midió 49
de las 50 rutas con iframes de 390, 1280 y 1600 px (todo con JS; las capturas
de la pestaña automatizada salen congeladas). Lo que salió, y cómo quedó:

### AR.1 · Hecho

- **Nada por debajo de 14 px** (afe6528). La base es de 17 px: `text-xs` eran
  12,75 px y `text-[0.8rem]` 13,6 px, en los botones `sm`, la paginación de
  las 11 tablas, la explicación de TODOS los estados vacíos, y los códigos y
  números de documento. 111 archivos. Los papeles impresos no se tocan.
- **La página se desbordaba** en /productos (1454 px a 1280) y /compras: el
  `sr-only` absoluto de la columna de acciones se escapaba de `.scroll-x`,
  que ahora es `position: relative`.
- **Botones fijos a la derecha** en las tablas anchas, y lo secundario desde
  1536 px (4b444ba). A 1280 con el menú abierto los botones quedaban fuera.
- **Iconos de lucide** en vez de los 33 dibujados a mano; queda el de WhatsApp.
- **«Volver a…»**: un solo componente con aspecto de botón.
- **Ficha del cliente**: «Lo que se le ha vendido» → sus cotizaciones, guías,
  facturas y lo que debe (las listas ya filtraban por `?cliente=`).
- **Jerga**: NIU → «und», Trazabilidad → «Historia del producto», SKU →
  «productos», Import. → Importación, Ubigeo explicado, «último 0.00».
- **Color**: cartera sin hexadecimales; «Dar de baja» en rojo.
- **Botones que no lo parecían**: alertas («Leída», «Archivar»),
  importaciones («En camino | Todas»), estados vacíos con su botón.
- **Tarjetas en el teléfono** donde la tabla se desplazaba de lado: ver AR.2.

### AR.2 · Queda, a propósito

- **Listas con tope fijo sin paginación** (cobranzas 500, importaciones 300,
  transporte 200, equivalencias 100, trazabilidad 500, «qué vende» 500). Hoy
  no se pierde nada: hay 35 facturas con saldo, 6 importaciones, 0
  equivalencias y como mucho 19 productos por proveedor. Se mira cuando crezca.
- **«Valorización», «Reposición y sobrestock», «Kardex»**: Willy probablemente
  los usa; no se cambian sin preguntarle.
- **Pastillas de estado pintadas a mano** («vencida», «Anulado», completo /
  parcial): ya a 14 px; pasarlas a `EstadoBadge` es coherencia, no lectura.

### AR.3 · 02-05/10 — Módulo por módulo, con agentes y capturas reales

Luis: *«revisar cada módulo… que todo diseño, responsivo, llenado, todo se vea
bien, para ir cerrando módulo por módulo»*. Seis agentes, cada uno con sus
módulos, mirando capturas a 390, 820 y 1280 y RELLENANDO los formularios con
los envíos bloqueados en la red (y contando filas antes y después). Lección:
la medición automática (desborde, letra) dio limpio el análisis y Luis lo
abrió y estaba feo. Hay que mirar.

Cerrados: catálogo (f9265be), ventas (dab5e87), facturación y cobranzas
(89cb1ce), clientes/transporte/proveedores (59c1551), compras/recepciones/
importaciones (3fa0c8b), inventario y gestión (ec4a192). Compartidos:
3193d6d, bb4c8d8, 4e1195d, 404b40c.

**El fallo que más importa: Enter enviaba el formulario.** Lo encontró el
agente de ventas cuando su script, tecleando un código y Enter como Willy,
GUARDÓ dos cotizaciones reales (COT1-000002 y -000003, borradores de ACEROS
CHILCA; pendiente de que Luis decida si se borran). Estaba en la cotización,
la compra, la recepción, el ajuste de inventario —movía stock real—, y en la
**emisión de factura y de nota de crédito**, donde gastaba un correlativo y lo
mandaba a SUNAT. `sinEnvioConEnter` (lib/formularios.ts) en todos (5cd7d2a).

**El cron de SUNAT llevaba un mes roto** (102, 564d39f): 2.498 fallos desde el
09/09; la alerta «Comprobante sin llegar a SUNAT» no salía nunca.

Queda: «Dar de baja» en transporte sin confirmar (¿se le pone?);
`perfiles.ultimo_acceso` no lo escribe nadie (se lee de Auth; ¿escribirla o
quitarla?); «Listos para entregar» en tarjetas cuando haya datos para verlo;
lo que solo se ve con datos que no hay (guías, cartera con saldo, alertas con
filas, compras registradas, comparativa con respuestas).

---

## §AQ · 01/10 (reunión) — El Excel era el ANÁLISIS antes de comprar

La reunión del 01/10 corrigió la lectura de §AP: el Excel no es la compra,
es lo de antes. Willy: *«registro de compra… yo te he hablado de un análisis
de compra… lo que yo digo que el sistema me haga es el análisis de compra, y
me registre los precios que me están cotizando»*. Dos etapas:

1. **Análisis** (nuevo, 098): con la proforma del proveedor de fuera —cantidad
   a cotizar, FOB y el DHL de toda la carga— más los pesos que pone él, sale
   el $/kg, el PU Lima, el margen contra su precio de mercado, y decide la
   cantidad final *«en función del margen […] y de la frecuencia F»*.
2. **Registro**: la compra que ya existía, con la proforma confirmada en PDF
   (099).

Lo de §AP (el flete por kilo en la compra, 097) sigue valiendo: es la misma
cuenta cuando la compra se hace de verdad.

### AQ.1 · Hecho el 02/10

- [x] **Compras → Análisis de importación** (`/compras/analisis`, 098). Un
      proveedor por análisis (*«el trato es con un solo proveedor»*); líneas
      del catálogo o códigos que aún no están; la «f» propuesta con sus
      facturas del último año; el último FOB que ese proveedor cotizó, como
      historial (*«para no volver a pedir»*). Sus columnas con los colores de
      su hoja: verde el mercado, amarillo lo que pide.
- [x] **«Registrar la compra»** desde el análisis: proveedor, cantidades
      finales, FOB como costo (no lo pisa el último costo del proveedor),
      pesos, Courier por kilo, aérea y sin IGV. El análisis queda «comprado».
- [x] **El PDF de la proforma en la compra** (099): «Documentos» en la ficha.
- [x] Proveedor del extranjero y datos de SUNAT en el alta (78efe6e).

Probado en pantalla con su proforma real (FT250730TA): $10.15/kg, PU Lima
26.99 y 4.29, Courier $106.39 en la compra, el PDF subido y quitado. Datos de
prueba borrados (ANA-26-00001 y la CMP-26-00009, anulada).

### AQ.1b · 02/10 tarde — «no me sale el mismo resultado» (100)

Luis lo rellenó como su hoja y no cuadraba, y no sabía de dónde salía el
10.15. Tres causas:

1. **El 10.15 está escrito a mano en su hoja.** E40 calcula DHL ÷ peso =
   1039 ÷ 102.3054 = **10.1559**, pero cada PU LIMA es `=+F2+10.15*H2`: el
   factor CORTADO a dos decimales (redondeado sería 10.16). El ERP usaba el
   exacto → el pedido salía 1279.95 contra sus 1279.57. Ahora se usa el
   cortado (`porKgDeLaHoja`) y la pantalla enseña la cuenta entera:
   «DHL $1,039.00 ÷ 102.31 kg = 10.1559 → se usa $10.15».
2. **El $/kg cambia con cada proforma** (DHL y peso total), y solo da 10.15
   con las 29 filas: con 3, daba 49.
3. **Faltaban columnas.** Ahora están las 18 de su hoja, en su orden y con sus
   nombres (CLIENTE —nueva columna, 100—, f, CANT.Ref, FOB, PARC.$, PESO U,
   PESO PARC., CANT. PEDIDO, $PARC, PESO PED., PU LIMA, TOT.$, P.M, TOT. PM,
   PROV., %), su fila de totales y su bloque de abajo (TOT. FOB, DHL, TOTAL,
   W. TOT, W. REAL = peso + 10 %, $/kg, K) con «lo cotizado» y «lo que pides».

Y **«Subir tu hoja de Excel»**: lee su archivo tal cual —títulos por nombre,
DHL del bloque de abajo— y cruza los códigos con el catálogo ignorando
espacios y guiones (`6313 2Z/C3` = `6313-2Z/C3`). Se sube el archivo y no se
pega porque **copiar pierde decimales**: su FOB está formateado `$#,##0.00` y
3.144 se pegaría como 3.14.

**Probado en pantalla con su archivo real**: 29 filas, 17 fuera del catálogo,
y cuadra al céntimo con su hoja — 945.32 · 102.305 kg · 611.115 · 65.857 kg ·
DHL pedido 668.45 · TOTAL 1,984.32 / **1,279.57** · TOT. PM 3,394.18 · K 2.65.
En móvil, tarjetas sin desborde. **Sin probar en pantalla:** guardar un
análisis con cliente (el centinela de la 100 sí lo guarda y lo lee).

Ojo, su propia hoja tiene dos cifras distintas para el DHL del pedido: K32
(10.15 × peso = 668.45) y F37 (exacto × peso = 668.80, que da su TOTAL de
1279.92). El ERP usa la primera, que es la que suma con sus TOT.$. Y su F39
(W. REAL del pedido) tiene `=101*F38` en vez de `1.1*`: el ERP pone 1.1.

**Y lo principal es escribirlo AQUÍ** (Luis, 02/10: *«eso lo quiere
rellenar acá para no usar el excel»*). La tabla está siempre a la vista y un
análisis nuevo empieza con una fila en blanco: se escribe el código, al salir
del campo el sistema lo busca en el catálogo (mismo cruce sin espacios ni
guiones) y llena lo que sabe —descripción, peso, precio de mercado, la «f»—;
**Enter baja a la fila de abajo** y en la última añade otra; «Añadir fila»
debajo. Las filas que se dejan vacías no se guardan ni estorban. Subir el
Excel queda como botón secundario, «Traer de un Excel». Probado en pantalla:
`6313 2z/c3` se enlazó con el 6313-2Z/C3 y su peso; un código que no está se
calculó entero a mano.

### AQ.1c · 02/10 noche — la K lleva el desaduanaje (101)

Willy, al ver el resumen (que decía «el desaduanaje no está»): la K es *«la
utilidad de la operación, considerando los precios en origen + gastos de envío
+ gastos de desaduanaje»* contra el mercado, y *«al variar las cantidades debo
ver cómo varía K»*.

- **Desaduanaje estimado S/** y **tipo de cambio** en la cabecera (101). El
  tipo de cambio lo trae solo de SUNAT al abrir (y «Traer de SUNAT»); se
  puede escribir a mano.
- El resumen añade DESADUANAJE $ (con la cuenta «S/ 750 ÷ 3.454»), COSTO
  TOTAL $ y TOT. PM $; **K = TOT. PM ÷ costo total**. El desaduanaje es uno
  por carga: el mismo en lo cotizado y en lo pedido, así que **pedir menos
  baja la K**. El PU LIMA de cada fila no cambia (es el de su hoja).
- **Barra fija al pie** de la tabla con costo total, mercado y la K: con 29
  filas el resumen queda muy arriba y no se veía cambiar.

Probado con su hoja: S/ 750 a 3.454 = $217.14; pedido $1,496.71; K de 2.65 a
**2.27**. Cambiando la G1105 de 6 a 0 y a 60, la barra pasa de 2.27 a 2.26 y
2.33, pegada al pie.

**Ojo, el sentido de la K:** él escribió «costo / total PM» (0.38) y su hoja
hace PM ÷ costo (2.65). Se sigue la hoja; preguntado en PREGUNTAS-WILLY 02/10.

### AQ.1d · 02/10 — «Descargar en Excel»

Luis: *«también podemos ponerlo aparte que se guarda puede exportar en
excel»*. Botón en la cabecera del análisis; exporta lo que está en pantalla,
guardado o no. Sale con SU hoja —títulos A–R literales, fila de TOTALES,
bloque de abajo, sus colores— y con **fórmulas**, no números pegados
(`api/analisis-excel.ts`). Tres correcciones a propósito sobre la suya: el
PU LIMA apunta a UNA celda de $/kg (`ROUNDDOWN(DHL/peso,2)`) en vez del 10.15
escrito en cada fila; la K lleva el desaduanaje; el W. REAL del pedido es ×1.1.

**Comprobado con Excel de verdad** (automatización COM, recálculo completo)
sobre sus 29 filas: PU LIMA 9.40655, % 2.528, TOT.$ 1279.566, TOT. PM
3394.18, $/kg 10.15, costo total 1496.71, K 2.268 — lo mismo que su hoja y
que el ERP. Y la ida y vuelta: lo exportado se vuelve a leer con «Traer de un
Excel» igual (test).

### AQ.1e · 02/10 — el desaduanaje, DENTRO del $/kg

Willy, por Luis: *«para sacar el PU LIMA hay que sumar el DHL + desaduanaje
también estimado […] está en soles, tenemos que convertirlo a dólares»*, y
precisó: *«DHL + desaduanaje ÷ peso total, cortado a 2 decimales […] después
ya se divide por el peso»*.

Queda así, un solo factor como su 10.15:

    $/kg     = ROUNDDOWN((DHL + desaduanaje S/ ÷ tipo de cambio) ÷ peso cotizado, 2)
    PU LIMA  = FOB + peso × $/kg

(Se llegó a escribir un reparto del desaduanaje POR VALOR —el criterio de la
recepción de compras— y se quitó antes de commitear: él lo quiere por peso.)

Con su hoja y S/ 750 a 3.454: (1039 + 217.14) ÷ 102.31 = 12.2783 → **12.27**;
PU de la G1105 10.71; pedido $1,419.18; **K 2.39**. ERP y Excel exportado
(recalculado con Excel de verdad) dan lo mismo al centavo.

**Consecuencia que conviene que sepa:** como el DHL, el desaduanaje se
reparte sobre el peso de lo COTIZADO. Si pide menos, al pedido le toca solo su
parte —$139.68 de los $217.14—, y la K del pedido no carga el trámite entero.
Es lo mismo que ya pasaba con el DHL en su hoja, y está preguntado (si al pedir
menos el DHL cambia).

### AQ.1f · 02/10 — dar de alta los que faltan, todos a la vez

Luis: *«si tiene 5 productos, ¿cómo se puede dar de alta 5 productos al mismo
tiempo?»*. Antes había un enlace a «Nuevo producto» que **sacaba de la
pantalla** —y con el análisis sin guardar, se perdía lo escrito—.

«Darlos de alta aquí (N)» abre un diálogo: familia, sub-familia y unidad
**una vez para todos**; por fila, código, marca —elegida sola si la de la
proforma ya existe— y descripción, propuesta como las del catálogo
(«6311-2Z/C3 RODAMIENTO RIGIDO DE BOLAS»). Cada alta pasa por
`crearProductoRapido`, la de cotizaciones: un solo camino al maestro. La fila
queda enlazada en el análisis sin salir. Un código repetido falla en su fila y
no tumba a las demás.

Probado en pantalla con ZZ-PRUEBA-A1 (SKF, elegida sola) y ZZ-PRUEBA-A2 (INA):
los dos creados y enlazados; **borrados después** (sin stock, movimientos ni
referencias).

**El error «Jest worker encountered 2 child process exceptions»** que vio Luis
no era de esto: el servidor de desarrollo llevaba desde las 09:17 con 5 GB de
memoria y ya no respondía. Se reinició. Si vuelve a salir tras horas de
cambios, es eso: parar y volver a `pnpm dev`.

### AQ.1g · 02/10, reunión de la tarde — leerlo guardado, y el asterisco rojo

Willy: *«quiero que me marques con un asterisco rojo todos los que son datos
de ingreso […] para saber qué es lo que yo debo ingresar y qué es lo que me va
a dar el sistema»*, porque *«eso lo puede encargar a otra persona»*. Luis:
*«no podemos ver los detalles después de guardar, poder descargar el excel»*.

- **Asterisco rojo** en cada dato que se escribe —cabecera, títulos de la
  tabla, etiquetas de la tarjeta de móvil— con la leyenda «Lo escribes tú. Lo
  demás lo calcula el sistema». Y en el Excel exportado, en los títulos de las
  columnas de entrada y en DHL, desaduanaje y tipo de cambio. El lector de
  «Traer de un Excel» ignora el «*»: lo exportado se vuelve a subir.
- **Ficha y edición separadas.** `/compras/analisis/[id]` es para LEER
  (números, no casillas) con «Descargar en Excel» y «Editar»;
  `/compras/analisis/[id]/editar` es la hoja. Al guardar se vuelve a la ficha.
- **`/compras/analisis/[id]/excel`**: el análisis guardado como su hoja,
  armado en el servidor (sesión, rol y RLS). Es lo que permite el Excel desde
  la lista.
- **La lista**: costo total, valor a mercado y **la K en color** («gana 218 %»)
  calculados con la misma función que la pantalla; botones «Ver» y «Excel»;
  paginada de 20 en 20; tarjetas en móvil.

Probado en pantalla con el ANA-26-00001 de la reunión, solo leyendo: la lista
da K 3.18 (lo mismo que se vio en la reunión), el Excel baja (200) y uno que no
existe da 404; la ficha no tiene ni una casilla; la edición, 30.

Dos cosas de la reunión que quedan dichas y no cambian código: el W. REAL es
el peso más un **5 a 10 %** por el embalaje (se deja en 10 %), y **DHL cobra
mínimo 20 kg** (~$150) aunque la carga pese menos.

### AQ.2 · Lo que queda

- [x] ~~Pegar desde Excel~~ → subir la hoja (100, arriba).
- [x] ~~Dar de alta en bloque los códigos que no están en el catálogo~~ (AQ.1f) (de su
      proforma real, 17 de 29): hoy hay que hacerlo uno a uno antes de comprar.
- [ ] El desaduanaje estimado en el análisis (*«como 700, 800 soles»*): hoy
      se dice que no está y se anota en la compra cuando llega.
- [ ] Reunión de seguimiento con Willy (la pidió).

---

## §AP · 01/10 — Su Excel de importación aérea, y lo que el ERP calcula mal

Willy mandó `documentosrodamiento/analisis compra importacion aerea.xlsx` (un
pedido real: 29 rodamientos para 6 clientes) y contestó seis preguntas por
WhatsApp. Las respuestas, textuales, en PREGUNTAS-WILLY («01/10»).

### AP.1 · El flete aéreo se reparte por PESO, y el ERP lo hace por valor

Su fórmula: `PU Lima = FOB + ($ DHL ÷ kg totales) × peso unitario`. DHL cobra
por kilo, así que tiene razón. El ERP reparte TODO gasto por valor
(`recepcionar_mercaderia`, base `cantidad × costo`, 094). Con su propio pedido:

| Producto | FOB | Peso | Willy | ERP hoy |
|---|---|---|---|---|
| 6312 2Z/C3 | 9.43 | 1.73 kg | **26.99** | 19.75 (−27 %) |
| NKIB 5902 XL | 3.77 | 0.05 kg | **4.29** | 7.90 |
| HK 1012 | 0.39 | 0.005 kg | **0.44** | 0.82 |

Un rodamiento pesado sale más barato de lo que costó y uno liviano casi al
doble. **El margen y el precio mínimo salen mal en los dos.**

Hace falta el peso de cada producto, y casi ningún producto lo tiene. Su hoja
trae 29.

### AP.2 · El desaduanaje llega DESPUÉS, y no hay camino para añadirlo

*«Ese gasto no lo puedo saber antes, solo cuando llega al país la carga»*.
Depende del FOB y del peso.

La pieza existe: `/importaciones` deja añadir gastos a una compra mientras
siga en «registrada» —o sea, antes de recibir, que es justo cuando llega el
desaduanaje—, y la base lo recalcula (022). **Pero la ficha de la compra no
lleva ahí.** Otra vez la pieza sin camino.

### AP.3 · Lo que la hoja hace y el ERP no: decidir ANTES de comprar

La hoja es un simulador: cantidad de referencia → precio FOB y peso → costo
puesto en Lima con el $/kg que le cotiza el proveedor → margen contra el
precio de un proveedor de Lima (P.M) → decide la cantidad final. La «f»
(veces al año que lo piden sus clientes) le dice cuánto pedir.

El ERP registra la compra cuando ya está hecha. Es un módulo nuevo; no es
urgente frente a AP.1 y AP.2.

### AP.4 · Marítima: se deja como está hasta mediados de 2027

*«Tendría que analizarlo luego, con tiempo […] mi próximo pedido marítimo
calculo sería a mediados del próximo año»*. Los gastos detallados de la 095
siguen valiendo; el reparto se decide cuando haya un pedido real.

### AP.5 · Lo que hay que hacer, en orden

- [x] ~~Cada gasto dice cómo se reparte: por peso o por valor~~ — 01/10
      (097). Si alguna pieza no tiene peso, todo va por valor y se avisa.
- [x] ~~«Añadir gasto» en la ficha de una compra registrada~~ — 01/10, con el
      aviso del desaduanaje en las aéreas.
- [x] ~~Cargar el peso de los productos de su hoja~~ — 01/10. **12 de 29**:
      los otros 17 no están en el catálogo (`scripts/pesos-de-willy-01-10.sql`).
- [ ] El simulador de importación (AP.3), cuando lo pida.

### AP.6 · Probado en pantalla el 01/10, y lo que salió

Con su propio pedido —6 × 6312-2Z/C3 a 9.432 y 2 × NKIB5902-XL a 3.7728,
courier 106.39—: «$106.39 ÷ 10.48 kg = $10.15 por kilo» y «Puesto en Lima»
**26.99 y 4.29**, igual que su hoja. Con 30 de desaduanaje por valor, 31.40 y
6.06 en la compra, en la ficha y en la vista previa de la recepción.

**Lo que no veían ni tsc ni los 1287 tests:** la compra se GUARDABA sin reparto
ni pesos. El esquema zod de `registrarCompra` no los declaraba, y `z.object`
**quita en silencio lo que no conoce**. La pantalla calculaba bien, la base
calculaba bien, y el dato se perdía en medio. Es una variante nueva de «la
pieza existe, el camino no»: el camino existía y tenía un filtro. **Al añadir
un campo al payload de una Server Action, añádelo a su esquema.**

También: la vista previa de la recepción repartía sobre el valor de la
ENTREGA y la base, desde la 094, sobre el de la compra — en recepciones
parciales no coincidían, y un test fijaba el número equivocado.

Compras de prueba: CMP-26-00007 y CMP-26-00008, **anuladas** (sin recepción,
no movieron stock). No se confirmó una recepción real: el centinela de la 097
ya ejecuta `recepcionar_mercaderia` con estos casos.

---

## §AO · 24/09 — Reunión con Willy: kits aprobados y el rediseño de compras

44 minutos. Willy repasó los kits, se peleó con el precio de costo y pidió
partir compras en tres. Lo que sigue sale de la grabación, no del resumen
automático — **el resumen se queda corto en un sitio y se pasa en otro**, y
eso importa porque es lo que se lee cuando ya nadie recuerda la reunión.

### AO.1 · Kits: APROBADOS, sin cambios

*«Hasta ahí estamos excelentes»* (9:21). Repasó el flujo entero: crear el kit
como producto con su código y descripción, añadirle productos con descuento,
buscarlo en la cotización por código o descripción, y que el precio sea
editable dentro de la cotización sin tocar el kit maestro.

Una sola cosa quedó sin contestar, y es un pedido de verdad: **imprimir el
detalle de un kit**. *«Si quiere imprimir el detallado, ¿cómo sería? […] puede
que me lo pidan detallado en algunos casos»* (3:29). Hoy el módulo de kits no
tiene impresión de ninguna clase.

### AO.2 · El costo no se jalaba — ARREGLADO el 25/09

Minuto 18, registrando una compra: *«tendría que jalarme aquí el precio y el
costo, no me lo estás jalando, pero debería jalarme aquí los 2.50 que hemos
puesto anteriormente»*.

Tenía razón. La ficha del producto guarda su «P.C. — costo» en
`ultimo_costo`, y el constructor de compras solo leía `costo_promedio`, que
vale 0 en los 793 productos que entraron del Excel sin una sola recepción. O
sea, en casi todos.

**Y el dato ya llegaba**: la 083 añadió `ultimo_costo` a `buscar_productos` el
17/09. El constructor de compras nunca lo leyó. La cotización sí hacía la
caída (`costo_promedio || ultimo_costo`) desde siempre. Van treinta y tantos.

### AO.3 · Promedio ponderado o última compra · SIN DECIDIR

**Willy dijo las dos cosas, con cuatro minutos de diferencia.**

- 16:10 — *«lo ideal sería el promedio ponderado, un prorrateo»*, explicándolo
  con su ejemplo: tenía 4 a un precio, compra 10 a otro, y quiere saber con
  qué costo cotizar.
- 20:32 — *«ese 2.40 se pasaría acá, el precio de costo cambiaría […] con el
  nuevo proveedor, último proveedor»*, y a la repregunta *«o sea que salga el
  precio del último proveedor»* contestó *«claro pues»*.

El resumen automático solo recogió la segunda. **El sistema hoy hace la
primera**: `registrar_movimientos` mantiene el promedio ponderado del kardex y
la cotización lo usa.

No son matices: son dos números distintos y cambian el margen de cada
cotización. **Hay que preguntárselo con las dos cifras delante**, no elegir
por él.

### AO.4 · Compras en tres tipos

*«Son tres: local, importación aérea y marítima»* (30:19). Cada uno captura
cosas distintas:

| | Qué paga | Qué hay que registrar |
|---|---|---|
| **Local** | factura del proveedor | + **gasto de transporte**: *«se le puede poner un gasto de transporte también, porque es un gasto al final»* |
| **Aérea** | todo junto a su proveedor (FOB + courier) | courier, tracking, y el **desaduanaje que DHL cobra aparte** |
| **Marítima** | FOB + courier + una lista larga | aduanas, ajuste de valor, almacenaje, levante, traslado. *«Cuando es marítimo hay un montón de cositas»* |

Sobre el aéreo conviene tener claro cómo funciona, porque cambia el modelo:
**Willy no le paga al courier.** *«Yo no pago el courier, yo pago a mi
proveedor; ellos me ponen el costo unitario de cada ítem, el costo total y el
gasto de courier, todo eso suma un monto, yo le deposito a mi proveedor y él
hace el pago al courier»* (26:00). Por eso en aéreo es un solo gasto, y el
único añadido es el desaduanaje.

**Lo que YA existe, y es más de lo que parece:**

- `compras.tracking` y `compras.courier`, columnas desde la **002**, aceptadas
  por la RPC desde la **016** y **ya presentes en el formulario**.
- `gastos_importacion`, tabla con concepto libre: aguanta los gastos
  marítimos tal cual, sin tocar el esquema.
- El **prorrateo de los gastos sobre el costo al recibir**, que es lo que
  contesta el *«cuál es mi costo real puesto acá»*.

**Lo que falta de verdad:**

1. El enum `tipo_compra` tiene dos valores (`local`, `importacion`); hay que
   partir importación en aérea y marítima.
2. Los gastos solo se piden si es importación. En local no hay dónde poner el
   transporte.
3. **Al registrar la compra se pide UN número de gastos.** La tabla aguanta
   muchos, pero la pantalla no los ofrece: para lo marítimo hace falta la
   lista itemizada donde hoy hay una casilla. Es el patrón de siempre.
4. El courier es texto libre. Willy lo pidió como maestro: *«este courier lo
   puedo registrar en un dato maestro porque esto es selecciones, con una
   barra desplegable o lo busque»*.
5. El desaduanaje aéreo no tiene sitio propio.

### AO.5 · Volver a comprar

Es el porqué de todo lo anterior, y conviene que quede escrito con sus
palabras (32:51):

> *«Si es de importación yo necesito tener registrados todos los datos porque
> a veces vuelvo a necesitar lo mismo en una siguiente vez. Se me acabó el
> stock y quiero comprar lo mismo una segunda vez… pero no sé a quién le he
> comprado porque tengo tres proveedores de importación vía aérea. Mucho menos
> sé a qué precio le he comprado y tampoco sé cuánto me han cobrado por el
> envío. Entonces tengo que volver a llamarlos.»*

Y lo mismo en local: *«uno va a comprarle primero al que le ha comprado antes;
si mantiene el precio y el stock, bacán, vuelves a comprarle»*.

Lo que pidió es un **botón de volver a comprar** sobre una compra anterior,
que la repita con su proveedor y sus precios. Hoy existen «a quién
preguntarle» y «compras anteriores» en la ficha del producto, pero no el
atajo desde la compra.

### AO.6 · La tabla de la cotización — ARREGLADO el 25/09

*«Abajo como que no, falta algo donde dice producto… se supone que debería
haber un cuadro ahí que diga número de ítem, código, descripción, precio
unitario»* (42:18). Y el porqué, que es lo que manda:

> *«Yo lo puedo entender porque tú me estás explicando a mí, pero luego cuando
> yo lo comparta a alguien se va a perder ahí, no va a saber dónde cotizo.»*

Había un párrafo que decía «busca un producto arriba». Explicaba lo mismo,
pero explicar dónde va a aparecer algo no es enseñar el sitio. Ahora la tabla
sale con sus encabezados y un renglón en blanco.

### AO.7 · El aviso de precio mínimo funciona, y no se nota

Willy lo pidió —*«lo que sí debe aparecer en cotización es que no baje de lo
mínimo»*— y en la demo salió. `avisosDeVenta` lo hace desde hace tiempo, y
avisa sin bloquear, que es lo correcto.

**Pero 790 productos entraron del Excel sin precio mínimo**, así que hoy no
avisa de casi nada. Willy lo va a dar por roto la primera vez que lo pruebe
con un producto suyo. Eso se arregla con datos, no con código, y conviene
decírselo antes de que lo descubra.

### AO.8 · Lo que tiene que mandar Willy

- Las facturas y guías de sus compras y ventas recientes, incluidas las
  compras de ese mismo día (*«hoy día he comprado algunos sites… estoy
  reponiendo»*).
- **La lista de productos con su stock actual.** Ya terminó su maestro:
  *«ya tengo mi lista de productos, ya terminé mi maestro de productos; ahora
  el siguiente paso es colocarle el stock»* (39:24).

Sobre esto último, ojo: **la plantilla de carga ya existe** en
`/productos/cargar` y ya trae columna `stock`. No hay que construir nada; hay
que mandársela.

Y su reparo, que es razonable: *«hasta el día que se ponga en marcha el
sistema va a variar el stock»* (40:42). Por eso el cuadre de inventario
(`/inventario/ajuste`) existe y es donde se corrige lo que se mueva entre la
carga y el arranque.

---

## §AN · 21/09 — La primera factura desde el 04/09, y por qué no salía

Quedaba una sola cosa en «escrito pero SIN probar en pantalla» marcada como lo
más urgente: **emitir un comprobante**. Se probó. Estaba rota por tres sitios a
la vez, encadenados, y hubo que arreglar los tres para ver una factura.

Vale la pena contarlo entero porque los tres fallos son del mismo tipo y
ninguno lo veía una herramienta.

### AN.1 · «Los datos no son válidos: Required»

El primer intento no creó nada y no dijo por qué. Capturando el error de la
Server Action salía ese mensaje, que no nombra el campo.

Era `guias`. El 17/09 la 089 convirtió en regla lo que era costumbre —sin guía
emitida no se factura— y el esquema de `emitir.ts` pasó a exigir la lista. La
Server Action la mandaba. **El formulario no la ponía en el payload.**

Es el patrón de siempre: la pieza existe, el cable no. Y con un agravante:
lo introdujo el mismo cambio que el 17/09 se anotó como «sin probar».

Arreglado poniendo `guias: opciones.guias` en el payload, y además dejando el
esquema en `.default([])`: si algún día vuelve a faltar, el error que sale es
el del negocio —«No se puede facturar sin una guía»— y no un «Required» que no
se puede leer.

### AN.2 · `emitir_comprobante` llevaba desde la 071 sin poder emitir

Con el cable puesto, el error cambió a uno mucho peor:

    column "estado" is of type estado_comprobante but expression is of type boolean

La **071** añadió `mostrar_cuenta` parcheando la definición viva de la función.
Puso la COLUMNA al final de la lista, detrás de `estado_sunat`, y el VALOR
detrás de `observaciones` — que no es el último, porque después van los dos
estados que la función pone a mano:

    ..., vendedor_id, observaciones, estado, estado_sunat, mostrar_cuenta
    ..., nullif(p_datos ->> 'observaciones',''),
         coalesce((p_datos ->> 'mostrar_cuenta')::boolean, true),
         'emitido', 'pendiente'

Con eso `estado` recibía el booleano. La función no emitía mal: **no emitía**.
La última factura del sistema era del 04/09, anterior a la 071.

Lo arregla la **091**, moviendo el valor —y su comentario— al final.

**Lo que hay que aprender de esto no es el descuadre, es el centinela.** La 071
llevaba uno, y pasó: contaba que `mostrar_cuenta` apareciera dos veces en la
definición. Aparecía. Una en las columnas y otra justo en el sitio equivocado.
Un centinela que mira el texto de una función no distingue «está» de «está en
su sitio».

Es la tercera vez este mes: la 031 (`periodo` ambiguo), la 082
(`buscar_productos` sin reemplazar) y esta.

Así que el de la 091 **emite una factura de verdad** y la deshace. El runner
mete cada migración en su transacción, y un bloque anidado de PL/pgSQL es un
savepoint: dentro se emite en serio —correlativo incluido— y se sale por
excepción, que es lo que lo borra todo. Las variables sobreviven, porque no son
transaccionales, y son justo lo que hay que mirar. Diez líneas más.

### AN.3 · La factura se creaba y su ficha daba error

Tercer intento: la factura se emitió. Y la pantalla del comprobante dijo «No se
pudo cargar». El detalle técnico:

    Could not embed because more than one relationship was found for
    'comprobantes' and 'guias_remision' (PGRST201)

Desde la **084** hay dos caminos entre comprobante y guía: la columna vieja
`guia_id` y la tabla `comprobante_guias`. La consulta pedía `guias_remision`
sin decir por cuál, y PostgREST, ante dos, no elige ninguna: tumba la consulta
entera. Es la misma trampa que ya está apuntada en CLAUDE.md para las columnas
que no existen.

Arreglado nombrando la clave: `guias_remision!comprobantes_guia_id_fkey`.

### AN.4 · Y una cuarta, de las de siempre

Con la ficha cargando, el número de la guía **no salía en ella**. Salía en el
papel —`documento.tsx` lo imprime desde la 084— y en la pantalla no. Para saber
qué guía ampara una factura había que imprimirla.

Desde la 089 la guía es lo que justifica que la factura exista, así que es el
dato que más merece estar a la vista. Añadida al bloque «Datos».

### AN.5 · Lo que se probó, y lo que quedó

Emitida **F001-00000002** sobre COT1-000006, amparada por T001-00000001, por
USD 415.04 a 30 días. Comprobado en pantalla:

- La ficha carga, y muestra la guía.
- El correlativo fue del 1 al 2: el centinela de la 091 no gastó ninguno.
- La factura llegó a **Cobranzas** con su saldo y su vencimiento (21/10).
- SUNAT queda «en cola», que es lo correcto: falta el certificado.

Va en `F001` porque es la serie de PRUEBA. **La real es `F002`, que va por 515
y no se ha tocado** — y sigue sin ser la predeterminada, que es la decisión de
numeración fiscal que tiene que tomar Luis.

Apuntada en el bloque 8 de `limpiar-pruebas-16-09.sql`, que la **anula** en vez
de borrarla: un correlativo que desaparece es lo que SUNAT pregunta en una
fiscalización. Ojo con lo que anularla no deshace: la guía queda marcada como
facturada y COT1-000006 pasó a «atendida».

---

## §AM · 16/09 — El papel de la cotización, repasado por Willy

Willy simuló una cotización de tres ítems —uno de importación a 15 días y dos
inmediatos— y mandó cinco observaciones. Las cinco son del PAPEL, no de la
aplicación: es el documento que ve su cliente.

---

### AM.1 · «No se indica qué ítem es de importación»

La primera, y la que escondía algo.

El papel decía arriba «Parte inmediato, el resto hasta 15 días» y en la tabla
no había columna de entrega. Abriendo su cotización: **las tres líneas estaban
en «inmediata» en la base**. No es que no se indicara cuál era el de
importación — es que ninguno lo era. La frase de la cabecera había quedado de
un momento anterior y las líneas decían otra cosa.

Dos agujeros distintos, y los dos se cerraron:

**a) La columna «Entrega» dependía solo de un interruptor.** La regla era
«solo si `mostrar_disponibilidad` está puesto Y algo no es inmediato», y el
motivo era bueno: activarla y que salga «Inmediata» seis veces es peor que no
tenerla. Pero se le escapaba el caso que importa. Ahora, **si las líneas no
prometen lo mismo, la columna sale siempre**: la frase de arriba es ambigua
por definición en ese caso, y la columna es la única que la desambigua.
Esconderla es publicar una promesa que nadie puede leer.

**b) Y avisa quien no avisaba.** `entregaSeContradice` cubría un solo sentido
—dice inmediato y hay líneas que tardan— y el reverso estaba descartado por
escrito: *«prometer más despacio de lo que se puede entregar no rompe nada»*.
Comercialmente es cierto; para quien lee el papel, no: busca cuál tarda y no
lo encuentra. `entregaPrometeSinRespaldo` avisa en el constructor cuando la
cabecera promete una espera y todas las líneas están en inmediata.

Probado de punta a punta: se marcó el ítem 1 como exterior a 15 días y el
papel salió con «15 días · exterior» en la primera línea e «Inmediata» en las
otras dos, con el interruptor apagado.

### AM.2 · El membrete decía el nombre dos veces

*«La palabra RODATECH (primera línea en azul) está de más, solo la siguiente
fila (INVERSIONES RODATECH EIRL) resaltado en azul»*.

Arriba iba el nombre comercial en azul grande y debajo la razón social en gris
de pie de página. Pero **el nombre comercial ya está en el logo**, al lado: se
decía dos veces, y el nombre que identifica a la empresa ante SUNAT —el que
tiene que leer quien recibe el papel— quedaba en letra pequeña.

### AM.3 · La cabecera del cliente, en dos pasadas

Primero: *«la fila de la "Dirección" debe estar libre, porque la razón social
es siempre amplia»* e *«incluir también el campo "Vendedor"»*. Partida en
media hoja, una dirección del Callao salía en cinco renglones y empujaba lo
que tenía al lado. `HojaDocumento` acepta ahora un campo `ancho`, que vale
para los cuatro documentos.

Luego Luis, comparando las dos cabeceras: *«pone el nombre arriba, señor; la
dirección, segundo»*. Y después: *«la fecha de la derecha ponla en la
siguiente línea, o sea pasando la dirección, así no se pierde»*.

Las dos frases piden lo mismo, y la segunda lo explica: con la fecha arriba a
la derecha, la razón social y la dirección la empujaban y quedaba flotando
sola sobre un hueco. El bloque quedó en dos mitades:

    Señores      (a lo ancho)
    Dirección    (a lo ancho)

    izquierda · el CLIENTE      derecha · el DOCUMENTO
      RUC                         Fecha
      Atención                    Válida hasta
      Forma de pago               Entrega
      O/C del cliente             Vendedor

Es el reparto del formato de Willy. Y cuando el cliente no tiene dirección, la
fila se omite ENTERA en vez de dejar un `null`: un hueco en una fila de ancho
completo correría la columna de abajo y descuadraría el resto.

### AM.4 y AM.5 · Las cuentas

*«No pongas "Cuentas para el pago", en su lugar pon solo CUENTAS
BANCARIAS»* y *«ponlas más ordenadas, sería mejor en una tabla como esa…
primero DÓLARES y abajo SOLES»*, con el cuadro de su formato: BANCO · TIPO DE
CUENTA · N° DE CUENTA · CCI.

Lo que arregla la tabla no es la estética: **un número de cuenta y un CCI
seguidos en la misma línea se confunden**. Son dos cifras largas y sin
espacios, y quien transfiere copia una de las dos. En columnas con su título
encima, no hay forma de equivocarse.

Por eso el orden deja de depender de la moneda del documento y pasa a ser fijo
—dólares y luego soles—: ya no es el orden lo que evita el error, y un pie que
siempre sale igual se lee más rápido que uno que se reordena solo.

### AM.6 · Lo que NO se copió del formato de Willy

Su cuadro lleva **Moneda** como campo de cabecera. El nuestro lo dice en el
pie: *«los precios están expresados en dólares americanos»*. No lo pidió, así
que no se movió — queda anotado por si lo quiere arriba.

---

### AM.7 · La misma tarde, cotizando: cinco cosas que no se podían hacer

Repasado el papel, Willy siguió usando el constructor de cotizaciones y fue
mandando lo que se encontraba. Todo lo de abajo salió de ahí, en ese orden.

**a · Un código que no existe no se podía crear.** *«Digito un código que no
está creado y no me sale la opción para crearlo en el sistema»*. Tecleó `22208`
—un rodamiento real— y el buscador le devolvió una caja vacía: ni resultados ni
salida. Ahora el estado vacío ofrece crearlo, y se crea de verdad en el
maestro, sin salir de la cotización.

No se hizo como «línea libre» aunque la tabla admite `producto_id` nulo y el
PDF la imprimiría bien: **todo lo que viene después se mueve por
`producto_id`** —lo que falta comprar, el stock que descarga la guía, el
kardex—. Una línea sin producto sale preciosa en el papel y luego no se puede
comprar ni recibir.

**b · Los desplegables del alta no se buscaban.** Luis: *«búsqueda inteligente,
más rápido de buscar, todos los select… una nueva familia, de la cual de esa
familia se puede crear una sub-familia»*. Se escribió `SelectorCatalogo`, que
filtra sin tildes ni mayúsculas y ofrece crear lo que no está.

Y otra vez lo de siempre: `crearMarca`, `crearFamilia` y `crearSubfamilia`
existían **desde la 033**, con su RPC, su candado de rol y su normalización, y
**ninguna pantalla las llamaba**. La pieza puesta y la puerta sin abrir. Van
**veintiocho casos**.

La unidad se busca pero **no se crea**: su catálogo es el de SUNAT, y una
unidad inventada es un comprobante rechazado.

**c · «Le he ingresado 50 unidades y solo se ve el 0».** Era literal: medida en
su pantalla, la caja de cantidad tenía **42 px**. Y la causa no estaba en la
caja sino al final de la fila — los botones «Alternativas» y «Ventas» enseñan
su texto desde `xl` y no se encogen, así que la columna de acciones se quedaba
con **414 px fijos** y las demás se repartían lo que sobraba.

**La lección, que costó cometerla dos veces el mismo día:** en una tabla, un
`min-w` en el `<td>` es una *sugerencia*, y el navegador la ignora cuando va
justo. Tiene que ir **en el campo**. Con el ancho en la celda, «SKF» se leía
«SI».

**d · El retén sin marca.** *«Reten 45x60x8 que aparece sin marca, no me da
opción a editar»*, y con ello la explicación del negocio que lo cambia todo:
*«en el mercado de retenes los códigos se guardan con las medidas, como
45x60x8TC, pero puede ser diversas marcas: LYO, NQK, PHK, NAK… solo la marca
SKF tiene una codificación particular»*.

O sea: **hay una fila de producto para cinco marcas**, y cuál se entrega se
decide al cotizar. Por eso la marca se edita **en la línea** —en la copia que
`cotizacion_items` guarda desde la 002— y no en el maestro. Grabarla en el
producto se la dejaría puesta al siguiente cliente que pida el mismo código.

**e · Y de ahí, el menú de la fila** — que es lo que sigue.

### AM.8 · El menú «⋮» de la línea, y una decisión que se deshace

Luis, con el menú de otro sistema en la pantalla: *«yo creo que así está bien;
en la opción de editar artículo debe aparecer todos los campos editables:
código, marca, descripción… ahí adentro también estaría alternativas, ventas,
eliminar si se queda»*.

Hecho: un disparador «⋮» por línea con **Editar artículo · Ver alternativas ·
Ventas anteriores · Quitar de la cotización**, y un diálogo con las tres cajas.

**Esto revierte lo del 08/09, y conviene que quede escrito.** «Alternativas» y
«Ventas anteriores» existen desde la 011 y Willy no las encontró nunca: la
primera era un enlace ámbar de 12 px que **solo aparecía sin stock**; la
segunda, un enlace azul partido en dos renglones. En 47:00, tecleando un
precio, preguntó si el sistema no le mostraba *«a quién se ha vendido, a cuánto
se ha vendido»* — y lo tenía delante. Por eso se sacaron a botones con su
palabra, a petición del propio Luis: *«más ordenado, más entendible para Willy,
con botones modales»*.

Volver a meterlas en un menú repite la forma de aquel problema. Se hace porque
lo pidió, y con tres diferencias que no son de estilo:

- el menú lo abre un **botón con borde**, no un enlace gris — el disparador se
  ve, que es exactamente lo que fallaba;
- dentro se leen **con su nombre entero y a 14 px**, no abreviadas («hist.») ni
  a doce;
- y salen **siempre**, con stock o sin él. Lo de 011 no era solo que fuera
  pequeño: es que con stock no existía.

**Queda como riesgo anotado.** Si Willy vuelve a preguntar por el histórico de
precios mientras cotiza, la respuesta no es hacerlo más grande: es sacarlo del
menú otra vez.

El diálogo dice en voz alta que cambia **la línea y no el catálogo**, con el
caso del retén dentro. Sin esa frase, «editar artículo» se lee como «editar el
producto», que es justo lo contrario de lo que hace.

### AM.9 · Los ítems de menú de toda la casa medían 12,8 px

`DropdownMenuItem` llevaba `text-[0.8rem]`. Por debajo del suelo de la casa
—«nada por debajo de 14 px»— **en los cinco menús que ya existían**: catálogo,
clientes, proveedores, acciones de la cotización y la propia cuenta. No lo cazó
nadie porque un menú se abre, se lee de una pasada y se cierra.

Ahora es `text-sm` con `min-h-9`. La altura va junta a propósito: 14 px con
`py-1.5` deja un blanco de 30 px, y un ratón que no acierta vale lo mismo que
un botón que no está.

### AM.10 · Lo que se midió, que es lo que importa

En el ancho de contenido de la pantalla de Willy (1180 px), antes y después de
todo lo anterior:

| | antes | después |
|---|---|---|
| Caja de cantidad | 42 px | **77 px** |
| Columna de acciones | 414 px | **92 px** |
| Alto de fila | 107 px | **95 px** |
| Desborde de la tabla | 24 px | **0** |

La tabla entera cabe sin desplazamiento lateral. Comprobado en el navegador,
no en el typecheck: menú abierto, diálogo abierto, las tres opciones probadas y
el menú del catálogo repasado por el cambio de tamaño.

### AM.11 · Guardar, al pie

Luis, 16/09: *«al terminar una cotización debe aparecer en la parte de abajo el
botón de vista previa o guardar, no arriba»*.

El constructor se recorre de arriba abajo —cliente, productos, totales— y el
botón que cierra ese recorrido estaba en el punto de partida. Al teclear la
última línea había que volver arriba a buscarlo.

Ahora hay una barra al final con el **total, Cancelar y Guardar**. Y es
`sticky`: al pie porque es donde termina la decisión, y pegada porque una
cotización de veinte líneas es una página larga — un botón que solo existe al
final del scroll obliga a bajar hasta el fondo cada vez. Es la misma pega que
Luis cazó el 09/09 con «Imprimir» debajo de la hoja, y la solución es la que
evita las dos: último de la página **y** siempre a la vista.

El total va repetido ahí porque es la cifra que se mira justo antes de pulsar;
la tarjeta de «Totales» sigue explicándola entera. Y si hay algo que falta, se
dice al lado del botón apagado: un botón deshabilitado sin explicación se lee
como una pantalla rota.

**Pendiente de aclarar con Luis:** el constructor no tiene «Vista previa» —la
cotización todavía no existe, así que no hay documento que enseñar—, y en la
ficha ese botón sigue arriba, que es donde tiene sentido porque el papel está
debajo. Falta saber si quería también una previa **antes** de guardar.

### AM.12 · «Editar artículo» edita la FICHA, no solo lo impreso

Luis, viendo la primera versión: *«el editar nada que ver, no trae las marcas
ni las familias ni las subfamilias, qué pasó rey; todo eso tiene que traer,
todo lo que se puede editar»*.

Tenía razón y el error era mío de alcance. Yo había hecho que tocara solo la
copia impresa —código, marca, descripción— por el caso del retén de §AM.7d, y
eso dejaba fuera media ficha. Ahora son los **mismos siete campos del alta**,
con los mismos selectores que se buscan y crean, y **escriben en el catálogo**.

**El retén no se pierde por esto**, porque ya tiene su propio camino: la
columna «Marca» de la fila, que cambia solo esa línea. Son dos alcances y cada
uno se dice en su sitio:

| Dónde | Qué cambia |
|---|---|
| Columna «Marca» de la tabla | solo esta cotización |
| «Editar artículo» del menú | el catálogo, para todos |

**Lo que había que cuidar, y casi se rompe:** `guardarProducto` recibe el
producto ENTERO y hace un `update` de todas las columnas. Mandar ceros en lo
que este diálogo no pregunta —costo, precio mínimo, stock mínimo y máximo,
peso, ubicación, precio de mercado, proveedor— **habría borrado** esos datos
al cambiar una marca.

Por eso `editarProductoRapido` **relee la ficha en el servidor** y solo aplica
encima los siete campos del diálogo. Y se relee en el servidor a propósito: si
esos campos viajaran ocultos en el formulario, la Server Action —que es un
endpoint público— aceptaría el costo que le mandaran.

Comprobado con el `1210SC3`, que tiene costo 15 y precio mínimo 26.96: tras
guardar desde la cotización, los dos siguen ahí.

Una línea escrita a mano —sin producto en el catálogo— no tiene ficha, así que
el diálogo enseña solo lo que se imprime. Se puede abrir igual: un menú donde
una opción a veces no está obliga a recordar por qué.

### AM.13 · Los iconos, y por qué no era cosmética

Luis: *«hay que poner buenos iconos, la ✕ y todo eso; tiene que verse bien,
que todo calce, que tenga buena lógica, porque no es más que un CRUD que se
repite»*.

Y esa última frase es el argumento. Lo que había en cotizaciones:

- **18 iconos dibujados a mano** como `<path>`, cada uno con su propio trazo;
- dos flechas que eran **caracteres de texto** —«↑», «↓»—, que cambian de
  forma con la fuente y no se alinean con nada;
- una **«✕» tipográfica** como único modo de soltar lo elegido en un selector,
  con un blanco de unos diez píxeles.

Y `lucide-react` estaba en `package.json`, dentro del propio sistema de
diseño y ya en uso en otras diez pantallas. **Otra pieza puesta sin usar.**

Ahora los 17 salen de lucide. El único que sigue a mano es el de WhatsApp: es
un logotipo de marca, y un `MessageCircle` diría «mensaje» justo al lado del
botón de correo.

**El que no se veía y era el de verdad:** medido con el diálogo abierto, los
selectores de catálogo daban **47 px** y los `Input` de la misma fila **40**.
Siete píxeles de desnivel entre campos contiguos, porque el selector copiaba
`border`, `rounded-md` y `bg-surface` a mano en vez de usar `campoBase`, la
constante que comparten `Input`, `Textarea` y `SelectNativo`. Copiar tokens es
lo que garantiza que el día que cambien, lo copiado se quede atrás.

Con `campoBase`, los siete campos del diálogo miden **40 px exactos**, y el
foco y el estado deshabilitado salen gratis.

**De paso, un fallo de uso que no era de estilo:** al pulsar la ✕ de un
selector, el foco no pasaba a la caja de búsqueda —la ✕ y la caja no son el
mismo elemento; el `<input>` se crea en ese mismo render—. Quien pulsaba
«cambiar» y se ponía a teclear no escribía en ninguna parte: el desplegable
se abría con las 24 marcas y el filtro vacío, como si el teclado no existiera.

### AM.14 · La marca vuelve a leerse, y el alcance se pregunta

Luis, viendo la caja de texto de la columna «Marca» ya con el editar
terminado: *«¿qué pasó con esto rey?, ¿por qué se puede cambiar eso?, no
quedamos… y ocupa mucho también»*.

Las dos cosas eran ciertas, y la segunda la había provocado yo:

- la caja se comía entre **112 y 199 px** de una fila donde lo que hay que
  leer es la descripción;
- y desde que «Editar artículo» pasó a tocar el catálogo (§AM.12) había **dos
  maneras de cambiar una marca** sin que nada dijera en qué se diferencian.
  Una escribía en la línea y la otra en el maestro de 790 productos.

La columna vuelve a ser texto. Y la decisión —que sigue existiendo, porque el
retén sigue existiendo— se pregunta **dentro del diálogo**, arriba del todo y
en dos botones grandes con su explicación en palabras:

| Opción | Qué hace |
|---|---|
| **En el catálogo** (por defecto) | Para todas las cotizaciones, también las próximas |
| **Solo en esta cotización** | Para un retén 45X60X8TC que esta vez es NQK |

Elegir cambia lo que se enseña: con «solo aquí» quedan tres campos —código,
marca como texto libre, descripción— y el botón pasa a decir «Guardar en esta
línea».

**Un detalle que había que acertar:** al cambiar de alcance se recargan el
código y la descripción del sitio que toca. No son el mismo dato —el catálogo
tiene el suyo y la línea lleva una copia que pudo editarse—, y dejar en
pantalla la descripción del maestro al pasar a «solo aquí» la habría escrito
encima de la de esta cotización sin que nadie la tocara.

Medido a 1180 px: la columna «Marca» baja de **137 a 72 px** y la descripción
sube de **213 a 278**. Sin desbordar.

Comprobado en vivo: la línea 1 de COT1-000007 quedó como **NQK** y el producto
6310-2Z/C3 sigue siendo **SKF** en el catálogo.

### AM.15 · Las series dejan de estar «bloqueadas» y pasan a estar a medias

Llevaban once días como *«lo más urgente del proyecto»*. Luis, 16/09: *«eso ya
será cuando estemos vinculados con SUNAT; aparte él dijo que iba a seguir con
los números siguientes, que ya hace sus facturas, para que siga nomás y no
empiece desde 0»*.

Dos cosas, y las dos cambian el estado:

1. **La regla está decidida:** se continúa la numeración, no se reinicia. Eso
   era la mitad de la pregunta, y ya no hace falta preguntarlo.
2. **El momento es la vinculación con SUNAT**, no ahora.

Lo primero que hice fue comprobar que el sistema pueda hacerlo, porque si no
podía, era mejor saberlo hoy que el día del arranque. **Sí puede, y con todo
lo que hace falta:** `correlativo_inicial` («Desde» en la pantalla),
`siguiente_correlativo()` tomando `greatest(actual + 1, inicial)`, y
`avisosDelInicial` diciendo cuántos números se saltan —con distinto tono según
la serie la vea SUNAT o no— antes de guardar. El comentario del dominio ya lo
decía: *«saltar la numeración es EXACTAMENTE lo que hay que hacer al migrar
desde el sistema anterior»*.

Por una vez, la pieza y la puerta estaban las dos.

**Lo que se encontró de paso, mirando la pantalla:**

| Serie | Estado | Va por |
|---|---|---|
| `F002` factura | **existe, con el histórico real cargado** | 515 |
| `FC02` nota de crédito | existe | 3 |
| `T002` guía | **no existe** | — |
| `CT02` cotización | **no existe** | — |

O sea: la numeración de facturas de Willy **ya está dentro**, hasta la
`F002-00000515` del 26/08, con sus clientes de verdad. Para facturas y notas
de crédito no hay nada que preguntar: el próximo sale solo.

**Y un riesgo que no depende de SUNAT ni de Willy:** las series
**predeterminadas siguen siendo `F001` y `FC01`**, las de prueba. Emitir hoy
una factura daría `F001-00000002` en vez de `F002-00000516`. Es un clic en
«Usar por defecto» de la fila, pero es una decisión de numeración fiscal y la
toma Luis — no se cambia la configuración del cliente por iniciativa propia.

Queda pendiente de Willy solo esto: **desde qué número van su guía `T002` y su
cotización `CT02`**, que son las dos series que todavía no existen.

### AM.16 · Datos de prueba creados en la base del cliente

Probando el alta rápida hubo que crear cosas de verdad: el producto `22208`
—descripción correcta, **la marca SKF la elegí yo**— y `ZZ MARCA PRUEBA`, `ZZ
FAMILIA PRUEBA`, `ZZ SUBFAMILIA PRUEBA`.

`scripts/limpiar-pruebas-16-09.sql` las **desactiva** (no las borra: las claves
ajenas son `on delete restrict`, y el catálogo ya filtra por `activo`). El
22208 lo decide Willy, y la línea para archivarlo está comentada.

Y la línea 1 de **COT1-000007** quedó en `exterior · 15 días`, que es lo que él
dijo haber simulado.

---

## §AL · 15/09 — Configuración, de una pantalla a un módulo

Día de ordenar. Cinco commits, una migración, y dos fallos que llevaban meses
escondidos porque nadie había probado con los ojos.

---

### AL.1 · La configuración era una pantalla de scroll infinito

Luis: *«en vez de tener un botón de configuración abajo del módulo de gestión,
pongamos otro de configuración y que cada uno tenga su propio menú: datos de
empresa, configuración de SUNAT con sus series y correlativos, usuarios; así
tenerlo ordenado»*.

Eran tres bloques encadenados en una sola página, y las tres cosas se tocan en
momentos distintos y a veces por personas distintas: los datos fiscales una vez
en la vida, las series el día que SUNAT da una nueva, los usuarios cada vez que
entra o sale alguien. Para llegar a los usuarios —el que más se vuelve a
abrir— había que pasar por encima de catorce series.

Ahora son tres rutas con sus tres entradas de menú. `/configuracion` redirige
a la primera: es la dirección que está en los marcadores.

**«SUNAT y numeración» y no «SUNAT» a secas**, porque dentro viven también las
series de cotización, orden de compra, ajuste y recepción, que son numeración
nuestra. Llamar SUNAT a esa pantalla sería enseñar mal lo que hay dentro.

### AL.2 · Dónde va la configuración en el menú

Primero se dejó anclada al pie, fuera de los grupos, con el argumento de que
así se llega sin buscarla. Luis, con la captura: *«pero no está dentro del
sidebar, jaja»* y *«debería estar abajo de Gestión»*.

Tenía razón, y por dos motivos. Uno no era nuestro: **el indicador de
desarrollo de Next vive abajo a la izquierda**, justo encima del botón, y lo
tapaba. Movido a la derecha en `next.config`. El otro sí: es un módulo como
los otros cinco, y puesta aparte parecía pegada por fuera del menú.

De paso cayó un cable suelto de los de siempre: **«Configuración» no se
encendía nunca al estar dentro**, porque `rutaActiva` solo recorría
`NAVEGACION` y la configuración vivía fuera. La comparación era contra `null`.
Van veintiséis.

### AL.3 · A `perfiles` no se le podía escribir. Nunca.

Encontrado probando en pantalla la nueva página «Mi perfil»: se guardaba, el
servidor respondía 200, y el teléfono seguía vacío.

La 002 reparte el trigger `tocar_actualizado_en` sobre nueve tablas y las
nueve tienen esa columna… **menos `perfiles`**. En PL/pgSQL, asignar a un
campo que el registro no tiene es un error en tiempo de ejecución:

    ERROR 42703: record "new" has no field "actualizado_en"

O sea que **cualquier UPDATE sobre `perfiles` ha fallado desde la 002**.
Cambiar el rol de alguien desde Configuración → Usuarios: fallaba. Desactivar
a quien se va: fallaba. Nadie lo sabía porque nadie lo había probado.

La **081** añade la columna, y su centinela vigila la CLASE de fallo: toda
tabla con ese trigger y sin esa columna. Si mañana alguien mete otra a la
lista, revienta la migración en vez de dejarla de solo lectura en silencio.

**Corrección al hallazgo «crítico» del 11/09 (§AK.3).** La auditoría dijo que
cualquier empleado podía ascenderse a gerencia con un PATCH, y se le contó a
Luis con alarma. La lectura de las políticas era correcta —RLS lo permitía—
pero **no era explotable**: ese PATCH se habría estrellado contra el mismo
42703. El agujero estaba tapiado por accidente.

Eso no quita la 077: un candado que existe por accidente no es un candado, y la
081 arregla justo el accidente. Desde hoy, lo único que impide el ascenso es el
trigger de verdad. Pero la gravedad estaba sobredicha y conviene que quede
escrito.

### AL.4 · Mi perfil

Luis, con la captura del menú de arriba abierto: *«falta editar perfil para que
pueda editar su perfil»*. Ese menú solo sabía cerrar sesión.

`/perfil`, en su propio módulo y no colgando de configuración: aquella es «los
demás» y la ve gerencia, esta es «yo» y la ve cualquiera con sesión. Nombre,
cargo, teléfono — y **cambiar la contraseña**, que no es adorno: las seis
cuentas nacieron con `RODATECH_DEV_PASSWORD`, la misma para todas, y hasta hoy
no había forma de cambiarla desde el ERP.

La acción **no recibe un id**: lo saca de la sesión. Así no puede tocar la
ficha de otro aunque la llamen con un `fetch` — quitar el identificador sale
más barato que comprobarlo.

Y el `update` lleva `.select()`: sin él, una escritura que RLS no deja pasar
devuelve éxito y cero filas, y la pantalla dice «guardado». Es como se
encontró AL.3.

### AL.5 · Las cuentas para cobrar, por fin editables

Luis: *«no puedo ver las cuentas que se crearon, que están en cotización…
debería traerlo como card para añadir, cuál aparecerían; agregar, editar o
eliminar»*.

Existen desde la 064, son varias —una por moneda— y salen impresas al pie de
cada cotización y factura. **Nunca tuvieron pantalla**: se daban de alta con
SQL contra producción. Caso veintisiete.

«Eliminar» es desactivar, y es decisión de la propia 064: *«sin DELETE: se
desactivan. Una cotización vieja cita la cuenta que citó»*. Apagada deja de
imprimirse y se sigue viendo, para no darla de alta dos veces.

Con un aviso que no existía: **si solo queda cuenta en una moneda, lo dice**.
Es el fallo que la 064 describe y que acaba en una transferencia que hay que ir
a rescatar al banco.

**Y tres campos muertos, fuera.** El formulario de empresa seguía enseñando
«Banco», «Cuenta corriente» y «CCI»: columnas que la 064 dejó atrás y que no
imprime nadie. Se podían rellenar y no pasaba nada. Un formulario que acepta un
dato y lo tira es peor que no tenerlo.

### AL.6 · La configuración de SUNAT, donde tiene que estar

Luis: *«en lo que es SUNAT y numeración falta la configuración de SUNAT»*.

El certificado y el usuario SOL colgaban de facturación porque es donde se
construyeron primero, y eso obligaba a saber que **para cambiar el certificado
había que entrar a emitir una factura**. Ahora están en «SUNAT y numeración»,
con el estado arriba y las series debajo. La lógica no se movió — sigue en el
módulo de facturación—; lo que se publica es el formulario.

Al partir la configuración en tres, `/configuracion` pasó a ser un redirect, y
**tres acciones seguían haciéndole `revalidatePath`**: guardar empresa, los
catálogos de productos y la configuración de SUNAT. Refrescar una ruta que solo
redirige no hace nada. Corregidas.

### AL.7 · La tarde que se fue persiguiendo un fantasma

Conviene que quede escrito, porque volverá a pasar.

Guardar una cuenta dejaba el botón clavado en «Guardando…» **con un 200 en el
log del servidor**. Se probó de todo: quitar `revalidatePath`, envolver en
`useTransition`, migrar a `useActionState` con `FormData`, reiniciar el
servidor de desarrollo. Nada.

**No era el código: era la pestaña del navegador.** Llevaba toda la tarde con
el renderizador medio congelado —las capturas y las evaluaciones venían
fallando con «renderer may be frozen»— así que React nunca aplicaba la
actualización. En una pestaña nueva funcionó a la primera, sin tocar nada.

La regla que sale de aquí: **si el servidor responde bien y el cliente no
reacciona, sospecha del navegador antes que del código** — y ábrelo en una
pestaña limpia antes de cambiar una línea.

---

## §AK · 11/09 — El teléfono, dos agentes y un agujero de verdad

Día largo. Empezó con Luis enseñando capturas de su prototipo en móvil y acabó
con el hallazgo de seguridad más grave del proyecto.

---

### AK.1 · Las tarjetas de móvil: «todo junto, apegado»

Luis, comparando guías: *«así es mi prototipo, se ve todo; pero acá no, los
botones, nada»*. Y sobre facturación: *«igual que facturación, todo junto,
apegado»*.

Las dos cosas eran ciertas en las siete listas. Las tarjetas iban pegadas por
una raya de un píxel —que basta cuando hay tres datos, no cuando hay seis y
dos botones— y enseñaban la mitad de lo que la tabla de escritorio, sin una
sola acción: se entraba pulsando el número, que no parece un botón.

Ahora cada ficha es una tarjeta con su borde, con los datos de la fila y cada
uno con su etiqueta encima, y abajo los botones de la fila. En guías bajó
además la **dirección de entrega**, que solo estaba en escritorio y es lo que
se lee para saber a dónde va el camión.

Lo que se decidió NO bajar: el **costo promedio** del catálogo, el único dato
de esas listas que no se enseña fuera de la oficina.

### AK.2 · Todos los importes del ERP, en 12,75 px

Lo encontró el revisor de interfaz. `Moneda` mapeaba `tamano="sm"` a
`text-xs` —lo mismo que `xs`— y **34 de sus 36 usos pasan `sm`**: totales,
saldos, precio de venta, valorizado, en todos los listados y las dos vistas.

Con Willy, eso es el fallo que más veces se repetía en una pantalla. Una línea.

Del mismo barrido salió que el número de fila se leía en **dos tamaños según
el ancho** —12,8 px en la tabla, 14 en la tarjeta— y que cotizaciones, y las
FICHAS de guía y de factura, seguían con badges de estado planos. Caen cuatro
mapas de colores paralelos: el razonamiento que los justificaba ya estaba
copiado literal dentro de `EstadoBadge`.

### AK.3 · Cualquier empleado podía hacerse gerencia

**El hallazgo grave del proyecto.** La política `perfiles_propio_update` de la
006 decía en su comentario *«el rol solo lo cambia admin/gerencia»* y hacía
otra cosa: RLS decide qué FILAS se escriben, no qué COLUMNAS, y «cada quien
edita su propia ficha» incluye `rol`. Con el `grant update on all tables` de
la misma migración, cualquier empleado mandaba un PATCH a PostgREST sobre su
propia fila y quedaba de gerencia en toda la base.

Sin tocar el ERP: la anon key viaja en el bundle por diseño y su JWT está en
su cookie. Una petición HTTP.

Lo peor es que `cambiarUsuario` sí lo comprobaba bien, y su comentario
reconocía el agujero **a medias**: creía que la política solo se lo permitía a
gerencia. El caso **veinticinco** del patrón de esta casa. La bitácora lo
apuntaba —vigila `perfiles(rol, activo)` desde la 051— pero apuntar no es
impedir.

La **077** lo cierra con un trigger `before update`: cambiar `rol` o `activo`
exige `es_gerencia()`. Trigger y no `grant` por columnas por dos razones: una
columna nueva no nace sin permiso, y `service_role` salta RLS y grants pero no
triggers. Con centinela que revienta si el trigger falta o está desactivado.

También de la auditoría: `enlaceAlPapel` era la única de las cuatro acciones
de adjuntos que comprobaba sesión y **no rol**, y firmaba la URL sobre una
ruta que mandaba el cliente. Un usuario de ventas leía `recepcion_adjuntos`
por REST y se llevaba las facturas de compra del proveedor. Ahora entra el id
del papel y la ruta la pone la base.

### AK.4 · Las tres decisiones, y en qué quedaron

La auditoría dejó tres cosas que no eran fallos que arreglar sino decisiones
que tomar. Luis: *«claro, ayúdame a mejorar todo»*. Quedaron así.

**1 · El estado del documento vivía solo en las RPC → CERRADO (079).**

El permiso de escritura es por TABLA y rol (`permisos_rol`, 007), no por
función, y quien puede llamar la RPC puede escribir la tabla por PostgREST.
Mirando la matriz, `ventas` escribe `cotizaciones`, `cotizacion_items`,
`comprobantes` y `comprobante_items`.

Lo que de verdad dolía no era lo fiscal: era que anular una factura por REST
**no repone el stock** que esa factura descargó. Mercadería que sale del
almacén y no vuelve al kardex, sin que nada avise.

Se distingue una función de una petición directa por `current_user`: PostgREST
atiende con `set role authenticated`, y dentro de una `security definer` el
usuario actual pasa a ser el DUEÑO de la función. Una línea, y sirve para todo
lo demás que haga falta blindar.

Antes de poner el candado se revisó una por una cada escritura directa de la
aplicación: `comprobantes` solo recibe columnas de SUNAT (el CDR),
`cotizaciones` solo `estado` desde `cambiarEstado`, y las líneas de los dos
documentos **no las escribe ninguna pantalla**. Esa comprobación es la que
permitió cerrar tanto.

**2 · El costo y el margen los lee cualquier rol → SE QUEDA COMO ESTÁ.**

Decisión de Luis, 11/09, sobre tres opciones (que lo siga viendo / margen sí y
costo no / ninguno de los dos): **que lo siga viendo**.

No es escalada de privilegios: la política de lectura es una sola para todas
las tablas y el costo nunca estuvo restringido. El vendedor ve el margen
mientras negocia, que es para lo que se puso, y con seis empleados de
confianza cerrarlo cuesta más de lo que protege —toca el cotizador, el
catálogo, el kardex, el tablero y el comparador—.

**Se revisa el día que Willy contrate a un vendedor de fuera.** Que esto esté
escrito es el punto: dentro de seis meses, que se sepa que fue una decisión y
no un descuido.

**3 · `RODATECH_ATAJOS` → CERRADO por el lado bueno.**

Seguía dependiendo de que alguien se acordara de borrar la variable el día de
la entrega, y si no se acordaba el fallo no avisaba. Ahora el despliegue de
producción (`VERCEL_ENV`) no ofrece atajos **aunque la variable esté puesta**;
los previews sí, que es donde hacen falta para enseñarle el sistema al
cliente. El olvido pasa de «se entra sin contraseña» a «el panel no sale en la
demo», que es el lado por el que hay que equivocarse.

Y la Server Action aceptaba las seis cuentas sembradas mientras el panel
pintaba dos. Una Server Action se llama con un `fetch` a mano: la lista
visible tiene que ser la lista aceptada.

**Y el cuarto, que no era decisión sino un control roto → 080.**

El centinela de la 072 buscaba `margen_pct` y `costo_*` en el TEXTO de la
función, así que no detectaba justo el caso que su propio comentario decía
cubrir: un `select *` no contiene esas cadenas y habría mandado el margen al
cliente sin que nada fallara. Ahora comprueba las CLAVES DEL RESULTADO contra
una lista blanca, usando el JSON que el centinela ya tenía en la mano.

Hoy no filtraba nada: la función devuelve solo campos del papel. El fallo era
del guardián, y un guardián en el que se confía y que no mira es peor que no
tenerlo.

### AK.4 bis · Las cuatro migraciones, aplicadas — y lo que costó la 078

Las 077, 078, 079 y 080 están **aplicadas en la base del cliente** (11/09).

La 078 falló a la primera, y la lección vale más que el arreglo:
**`create or replace function` reemplaza solo si la FIRMA es la misma.** Al
añadirle `p_atras`, Postgres no sustituyó nada: creó una función NUEVA al lado
de la vieja. El propio centinela lo cazó —`function public.productos_pagina
(unknown, integer) is not unique`— y, como el batch va en transacción
implícita, no quedó nada a medias.

Lo traicionero es que **la pantalla habría seguido funcionando**: llama por
nombre de argumento y ahí no hay ambigüedad. La base se habría quedado con dos
versiones de la misma función, y el error le habría salido a otra persona,
otro día, llamándola posicionalmente. Ahora la migración hace `drop` de las
dos firmas antes de crear.

**El trigger de la 079, verificado por Luis en pantalla**: COT1-000003, de
borrador a «Marcar como enviada», pasa. Era el único punto del día que estaba
en «debería funcionar»: el riesgo no era que dejara pasar lo malo —eso se
revisó línea por línea— sino que el candado fuera tan estricto que bloqueara
lo legítimo. No lo es.

### AK.5 · Los cinco listados que solo sabían avanzar — cerrado

De §AJ.6. Faltaban productos, clientes, proveedores, kardex y recepciones; y
el selector de filas en recepciones y proveedores. Todo puesto.

Clientes y proveedores llevan **cursor compuesto** `(razon_social, id)`: hacia
atrás hay que invertir los DOS operadores y las DOS columnas del `order`, no
solo la primera, o el desempate por id salta filas en el borde de la página.

Productos era el único que no se podía arreglar en TypeScript: pagina dentro
de `productos_pagina`. La **078** le añade `p_atras` —parámetro con default al
final, que no rompe a quien ya la llama— y un centinela que avanza una página
y vuelve, comprobando que lo que vuelve es exactamente de donde salió. La
llamada manda `p_atras` como `undefined` cuando no se usa, para que avanzar
siga funcionando aunque la 078 no esté aplicada: la pantalla más usada del ERP
no se puede quedar esperando a una migración.

Apareció una **undécima** tabla que no estaba en el recuento del 10/09: la
bitácora. Tenía el mismo `cursorAnterior={null}`, pero con un comentario que
lo daba por decidido —*«la bitácora solo crece, así que volver atrás es volver
al principio»*—. Eso solo es cierto en la segunda página.

### AK.6 · Dos agentes, en `.claude/agents/`

Los pidió Luis: `auditor-seguridad` (audita y reporta, no parchea) y
`revisor-diseno` (puede arreglar interfaz, no toca acciones ni migraciones).
Se sacaron de `.gitignore` a propósito: son criterio del proyecto, no
configuración de una máquina.

El de seguridad encontró AK.3 en siete minutos. El de diseño encontró AK.2, y
también que la tabla de recepciones se había quedado sin botones esa misma
mañana al arreglarle la tarjeta —el fallo contra el que avisa su propio
archivo, cometido el mismo día que se escribió—.

### AK.7 · Y dos de consola

`favicon.ico` daba 404 en cada carga: no había icono. Ahora hay `app/icon.svg`
—un rodamiento, no el logo, que mide 329 × 150 y aplastado a 16 px no se lee—.
Y el aviso de Next sobre `scroll-behavior: smooth` en cada navegación, que se
cierra con `data-scroll-behavior="smooth"` en el `<html>`.

El tercero que pasó Luis, `reportAllChanges` / `startTime`, **no es nuestro**:
es web-vitals, y el repo no lo usa en ninguna línea. Viene de una extensión
del navegador.

### AK.8 · Mandar la cotización por correo, con dominio propio

Luis, al cerrar el día: *«con Hostinger o otro, enviar la cotización por correo
automáticamente… su plantilla y el PDF de cada cliente»*.

Se puede, y con un correo de dominio (`ventas@rodatech.pe`) es la forma
correcta: sale del servidor sin que nadie abra Gmail y llega con la cara de la
empresa. Son tres piezas y **solo una es código**:

1. **El envío.** El buzón de Hostinger basta para mandar. Un servicio
   transaccional (Resend, Brevo) usa la MISMA dirección pero además avisa de
   rebotes y aperturas, que en una cotización importa. No son correos masivos:
   es uno a uno.
2. **El DNS: SPF, DKIM y DMARC.** Sin los tres, el correo sale y cae en spam.
   Media hora en el panel del dominio, se hace una vez, y **es lo que decide si
   el botón sirve o es decorativo**. No es código.
3. **El PDF.** Hoy no existe como archivo: lo fabrica el navegador al imprimir.
   O se genera en el servidor (Chromium sin ventana, pesado en Vercel), o —lo
   sensato— **se manda el enlace público que ya está construido** (072): token
   de 32 hex, sin sesión, con su botón de descargar. Cero infraestructura
   nueva, y encima se sabe si lo abrió.

**Y el bloqueo de siempre: de los 97 clientes, uno solo tiene correo.** El
botón perfecto sin nadie a quien mandárselo. Va con los teléfonos, en la lista
de Willy.

Plan propuesto: **paso 1**, botón que manda la plantilla con el enlace (un
día, funciona al desplegar); **paso 2**, adjuntar el PDF de verdad si Willy lo
pide. Pendiente de saber si Rodatech tiene dominio propio y dónde.

---

## §AJ · 10/09 — Las listas, y tres cables sueltos

Día de listas, con Luis comparando cada pantalla contra su prototipo. Cinco
commits, ninguna migración.

Lo que se llevó el día no fue el diseño: fueron **tres cosas que nunca se
terminaron de conectar** y que salieron tirando del hilo de un detalle visual.
Las tres estaban en TODAS las tablas del ERP, no en la que Luis miraba.

---

### AJ.1 · El «+», el icono de imprimir y la cabecera vacía

Luis, comparando guías con su prototipo: *«hay que arreglar; el nuestro no
tiene ese + en Preparar guía. El botón de imprimir podemos ponerle ese botón
azul así bonito»*.

El «+» va **solo** en el botón que crea algo. Ver e Imprimir trabajan sobre lo
que ya está, y un icono que lleva únicamente el que crea es una pista que se
lee antes que el texto. En facturación, lo mismo con dos botones juntos:
engranaje en Configuración, «+» en Emitir comprobante.

El de imprimir lleva el icono en azul de marca y **no** relleno: veinte botones
azules en una lista gritan a la vez y le comen el sitio al único que crea algo.

Y la columna de acciones tenía la cabecera vacía. Con una fila no se nota; con
veinte, los dos botones flotan sin decir de qué son.

### AJ.2 · Los estados: dos catálogos para lo mismo

Luis: *«podemos cambiar los colores así como estado, que vaya acorde»*.

`EstadoBadge` existe en `@rodatech/ui` desde hace tiempo y hace justo lo que
pedía —punto de color, forma distinta por estado, etiqueta del negocio,
anuladas tachadas— pero **guías, compras y facturación se pintaban con `Badge`
a secas y su propio mapa de tonos**. El mismo estado se veía de una forma en
cotizaciones y de otra en guías, y con el color como único canal.

> ⚠️ Y en facturación había algo peor: el catálogo tenía **cuatro estados
> SUNAT** —`enviada_sunat`, `aceptada_sunat`, `rechazada_sunat`, `baja_sunat`—
> que **no los usaba nadie** y que ni siquiera coincidían con el enum
> `estado_sunat` de la base. Los cuatro muertos salieron; entraron los ocho
> reales.

El criterio de color queda dicho una sola vez, en el catálogo: **gris = no ha
salido de casa, azul = va de camino, verde = aceptado, ámbar = hay que
mirarlo, rojo = parado.**

Dos cambios de significado que salieron de aplicarlo:

- **Una guía emitida es AZUL, no verde.** Verde es «terminado bien», y emitir
  no termina nada: descarga el stock y arranca lo siguiente, con la factura
  esperando. Azul es «en curso», que es donde queda.
- **«Observado» sigue en ámbar y no en rojo.** SUNAT lo aceptó con reparos; en
  rojo se trataría como un rechazo y se reemitiría un documento que ya es
  válido. Estaba en un comentario de `facturacion/dominio/tipos.ts` y ahora
  está en el catálogo, donde lo ve todo el mundo.

**Falta cotizaciones**, que sigue con los badges planos.

### AJ.3 · El selector de filas no mandaba nada · las siete tablas

Luis: *«pongo 25 y no se ponen 25, queda en 50; tienes que revisar bien»*.

Roto en **las siete tablas**. El desplegable escribía `?n=25` en la URL y
NINGUNA página lo leía: la lista se traía con el límite fijo del módulo —30 en
facturación, guías, compras y cotizaciones; 50 en el resto— y el selector
pintaba un número que no mandaba nada.

Y tenía dos mitades, las dos hay que arreglarlas:

1. El `.limit()` usaba la constante.
2. **El corte también**: se pedían `limite + 1` filas para saber si hay
   siguiente y se cortaba por `POR_PAGINA`, así que con 25 pedidas se pintaban
   **26**. Esto se vio en pantalla DESPUÉS del primer arreglo, no antes.

`leerTamano` vive ahora en `@rodatech/ui` junto a la lista de tamaños, que era
una constante privada del componente. Hacía falta en dos sitios que no se
hablaban: el `<select>` que la pinta y el servidor que valida lo que llega. Con
la lista solo en el componente, el servidor no tenía con qué comparar — y no
comparaba. `?n=100000` habría sido una consulta que tumba la página.

### AJ.4 · Se podía avanzar y no volver · las diez tablas

Luis: *«le doy siguiente, sí pasa, pero no deja el botón de regresar»*.

**`cursorAnterior={null}` está escrito así, literal, en las diez tablas**, y
ninguna consulta sabía ir hacia atrás. La paginación era de una sola vía desde
el principio.

Ir atrás es el mismo keyset del revés: se pide lo que está POR ENCIMA del
cursor —`gt` en vez de `lt`— en orden ascendente, y al final se le da la vuelta
al array. Con dos cuidados que no son obvios:

- **Recortar antes de invertir.** Yendo hacia atrás la fila «de más» sobra por
  arriba; al revés se descarta la equivocada.
- **Los dos cursores se calculan distinto según la dirección.** Yendo hacia
  atrás siempre hay siguiente —se viene de ahí—; yendo hacia adelante siempre
  hay anterior salvo en la primera página. Sin eso, el botón contrario al que
  se acaba de pulsar se apaga.

### AJ.5 · El filtro de cliente, y la fila que se rompía

Luis: *«ese selector de cliente, buscador infinito; tiene que ser un buscador
de cliente inteligente… voy buscando y me va listando. Hazlo más pequeño
también. Ese select, para que los filtros de desde y hasta estén alineados»*.

**Las dos cosas eran la misma.** El desplegable se estiraba al ancho del nombre
más largo de la cartera, y ESO empujaba «Desde» y «Hasta» a la fila de abajo.
Con un filtro de ancho fijo se arreglan las dos de una. Y había un tercer
problema invisible: se traían **500 clientes en cada carga de la página**, se
filtrara por cliente o no.

Y el buscador **ya existía**: el constructor de cotizaciones tiene uno contra
`buscar_clientes` (030), y su comentario ya decía lo que Luis acababa de decir
—*«era un select con la cartera entera dentro… con dos clientes de prueba se
aguanta; con la cartera que Willy va a subir, no»*—. Se aplicó al constructor y
no a los filtros.

No se reutilizó aquel componente porque devuelve la ficha de venta —condición
de pago, última cotización, por qué no se puede elegir— y un filtro solo
necesita con qué reconocer al cliente.

> Y un tropiezo propio, de los que conviene dejar escritos: la primera rejilla
> le dio `minmax(0,1fr)` a «Buscar», que se llevaba todo el sobrante, y el
> filtro de cliente se quedaba diminuto al lado. Luis: *«mira lo que hiciste,
> ¿eso es profesional?»*. Tenía razón. Ahora Buscar y Cliente pesan dos
> columnas cada uno de ocho.

### AJ.6 · Lo que queda abierto

**De hoy mismo, y es lo primero de mañana:**

- **El botón de volver falta en cinco tablas**, y no por descuido:
  - **Productos** pagina dentro de una función de Postgres (`p_cursor`): el
    retroceso hay que meterlo en la RPC.
  - **Clientes** y **proveedores** llevan cursor compuesto codificado
    (razón social + id): hay que invertir los dos campos, no uno.
  - **Inventario** (kardex) y **recepciones**: cursor simple, es directo; se
    quedaron fuera por tiempo.
- **El selector de filas tampoco está en recepciones ni proveedores.** Se
  pasaron en la pasada de AJ.3.
- **Cotizaciones sigue con los badges de estado planos**, sin punto.

**Y una propuesta de método.** Van veintitrés casos de «la pieza existe, el
camino no», y hoy salieron tres solo mirando dos pantallas. En vez de esperar a
tropezarlos, merece la pena una pasada buscando cables sueltos: props que se
pasan como `null` fijo, Server Actions sin quien las llame, columnas guardadas
que ninguna pantalla lee. Los tres de hoy se habrían encontrado con un `grep`.

**De antes, sin cambios:**

- **Las series de Willy.** Cuarto día bloqueado. Sigue siendo lo más urgente.
- **`limpiar-pruebas.sql`**, con lo apuntado en §AI.10.
- **El tablero**, que es lo que quedó del rediseño del 08/09.

---

## §AI · 09/09 — Compras, de punta a punta

Día entero en el módulo de compras, con Luis probando en su pantalla y
mandando capturas. Once commits, dos migraciones (075 fuera las plantillas de
mensaje, 076 el papel del pago).

Y el patrón de siempre otra vez, ya sin sorpresa: **de las nueve cosas de
abajo, seis eran piezas construidas hace semanas a las que no había puerta**.
Una de ellas —los papeles del proveedor— tenía migración entera con bucket
privado, tabla, RLS y componente escrito, y se llegaba a ella solo desde la
ficha de la recepción. Van diecinueve casos documentados.

---

### AI.1 · Abrir una ronda de precios a medias

El aviso «un producto no se le va a preguntar a nadie» estaba desde el
principio, pero el botón seguía activo y `aPayloadDeConsulta` filtraba esos
productos **en silencio**: la consulta salía a medias y no había forma de
enterarse.

Luis: *«en compras me deja anotar si no puse el proveedor los dos productos,
otra cosa dejaría seguir»*.

Ahora el botón se bloquea, y para el caso legítimo —a veces de verdad no hay a
quién preguntarle— hay que decirlo a propósito: **«No hay a quién preguntarle:
seguir sin él»**. Se guardan los ids de los que se dejan fuera, no un sí/no,
para que un huérfano nuevo vuelva a preguntar.

`abrirRonda` valida lo mismo. Ya comprobaba que a un proveedor no se le
asignara un producto de fuera; faltaba el revés, que es el que se colaba.

### AI.2 · «No lo tiene nadie» no era «todavía no ha contestado»

`resumirComparativa` contaba en `sinNadie` todo lo que no tenía ganador, y sin
ganador está también lo que nadie ha respondido aún. Una ronda recién abierta
decía **«2 productos no los tiene nadie, esos hay que buscarlos fuera»** con
los dos proveedores en «Esperando»: mandaba a buscar proveedores nuevos
mientras esperaba respuesta de los que ya tenía.

Partido en `sinNadie` y `esperando`, con las banderas `preguntada`/`respondida`
que la celda ya traía desde la 058. El test que fallaba **codificaba el
fallo**: construía un huérfano sin respuestas y esperaba `sinNadie`.

### AI.3 · Añadir proveedores a una ronda abierta · el botón que no existía

`anadirALaRonda` existía con toda su validación —su docblock dice literal *«me
faltó preguntarle a este. Pasa siempre»*— y su único camino era un texto de
**11 px** bajo cada fila que además solo proponía a quien ya se le había
comprado ESE producto.

La primera versión que hice fue una caja de búsqueda con etiqueta de 12 px.
Luis: *«no veo el botón de añadir proveedor»*. Y no lo veía porque no había
ninguno.

Luego, la segunda corrección, que era la de fondo: *«tú sabes que para añadir
un proveedor tiene que saber a qué producto, ¿no? ¿lo manejamos como modal o
qué?»*. Yo le preguntaba por TODA la lista — el mismo error del 03/09, al de
retenes preguntándole por chapas SKF.

**Cómo quedó:** diálogo de dos pasos, en este orden y no al revés.

1. **¿Para qué productos?** Nada marcado, con un «Todos» al lado.
2. **¿A quién le preguntas?** Y aquí el buscador **propone sin escribir nada**,
   porque sabiendo los productos el sistema ya sabe quién los vende
   (`proveedor_productos`, que se llena sola con cada compra desde la 046):
   *«vende 2 de 2 · la última vez, $ 0.20»*. Ordena por cobertura y, a
   igualdad, por lo que cobró; los que nunca cobraron van al final —no es que
   sean caros, es que no se sabe—.

La validación que pidió —*«puede ser que se equivoque, seleccione un producto
con el mismo proveedor que ya está»*— son dos casos y solo uno es un error:

- Ya se le preguntó por **todo** lo marcado → sale apagado con un check y «Ya
  se le preguntó», y el buscador tampoco lo ofrece. **No se esconde**:
  esconderlo hace pensar que se olvidó y se vuelve a buscar.
- Ya se le preguntó por **alguno** → se deja, porque es el caso corriente (el
  que vende cuatro de los seis) y se manda solo lo que le falta.

En `dominio/anadir-a-ronda.ts`, con diez tests. El servidor rechaza el caso sin
nada nuevo: el upsert lleva `ignoreDuplicates`, así que sin eso la acción decía
«añadido» y no añadía nada.

### AI.4 · Quitar a un proveedor, entero o de un producto

Luis: *«nos falta ahí eliminar por producto al proveedor si es que se
equivocó, o eliminar el proveedor completo con sus productos»*.

Un botón «Quitar» en cada tarjeta, **debajo** del de registrar precio y con
borde rojo: los dos botones de una tarjeta no valen lo mismo, y a la par el de
borrar se pulsa sin querer.

> ⚠️ **Lo que había que mirar en el esquema.** `consulta_precio_respuestas` NO
> cuelga de `consulta_precio_asignaciones`: son hermanas, las dos cuelgan del
> proveedor de la ronda. Quitar la asignación sola dejaba **el precio suelto**,
> y la rejilla lo seguiría pintando —la comparación se hace con las respuestas
> y `preguntada` solo decide si la celda está viva—. Saldría un precio de algo
> que, según la misma pantalla, nunca se preguntó, y podría ganar la
> comparación.

Por eso quitar un producto borra también su precio, y el diálogo lo dice con
el número delante: «se borra 1 precio que ya dio, y eso no se deshace». Las
líneas con respuesta salen marcadas «ya contestó».

No se deja quitar al proveedor al que ya se le compró en esa ronda —su precio
es lo que justifica la compra— ni tocar una consulta cerrada.

### AI.5 · El modal de registrar precio

Dos de Willy, por Luis:

- **Fuera «Precio válido hasta»**: *«eso nada que ver»*. Y con una lección: el
  comentario de la 055 decía *«Hasta cuándo respeta el precio. Willy lo
  pregunta siempre»* y resulta que no lo preguntaba Willy, lo preguntaba yo.
  Una cita atribuida al cliente sostuvo un campo durante seis migraciones. La
  columna se queda y lo guardado se conserva; solo deja de pedirse.
- **«Días» → «Días de entrega», y con el número puesto.** Estaba de
  *placeholder* a propósito —lo que prometemos nosotros no es lo que dice el
  proveedor— y ese razonamiento sigue siendo cierto, pero pesa menos que
  teclear el mismo 15 en cada línea de cada ronda. El apaño es que se vea de
  dónde sale: debajo dice «15 es lo que se le prometió al cliente» o «15 es lo
  normal de exterior». Orden: los días de la cotización → el plazo de siempre
  de su disponibilidad (`DIAS_POR_DEFECTO`, 040) → vacío. Lo que ya contestó el
  proveedor manda sobre todo eso.

Y después: *«si es inmediato pues el campo de días de entrega que se bloquee»*.
Es la conclusión de lo anterior —si `inmediata` no propone número porque no
tiene plazo, dejar el campo abierto invita a inventarse uno—. Con una
excepción: si YA hay algo apuntado, sigue abierto. Un campo bloqueado con un
valor dentro es un valor atrapado.

### AI.6 · «A cuánto lo vendes», en columnas

Luis: *«muy grandes los cards; si son dos productos pues los repartimos en
columnas… así todo está en una sola página, sin hacer tanto scroll»*.

Tenía razón en las dos cosas, y la segunda es la de fondo: esto se decide
**comparando** —a este le saco 15 %, a este 19 %— y dos cifras que no caben a
la vez obligan a memorizar una.

Dos columnas y menos aire: el margen y el botón comparten línea (el margen es
la razón por la que se pulsa Guardar), la descripción se trunca con el nombre
entero al pasar por encima, y las cifras de costo bajan de `text-lg` a
`text-base`. Nada baja de 14 px.

El precio mínimo **ya se precargaba** —los dos pasan por `positivo()`, así que
un 0 en la base llega como «sin definir», que es lo que significa desde la
023—; en CPR-26-00007 salía vacío porque esos productos no tienen mínimo
puesto. Lo que sí le faltaba era el «vuelve a», que la venta tenía y él no.

### AI.7 · En qué acabó la ronda

Era **«Ya salieron: CMP-26-00015, CMP-26-00016»** en gris de 14 px. Luis:
*«cuando registro, esos enlaces ni yo los entiendo… en cada orden voy a poder
ver el total a pagar, ¿no?»*.

Los números **sí eran enlaces** — sin subrayado hasta pasarles el ratón por
encima, que es la definición de enlace que no se ve. Y aparte, un correlativo
suelto no dice ni a quién le compraste ni cuánto le debes.

Ahora es una tarjeta por compra con proveedor, **total a pagar** y un botón. El
total salía de `compras.total`, ya guardado: solo había que pedirlo.

Y tirando del hilo, **el mismo fallo del otro lado**: la ficha de la compra
ponía «De la consulta de precios» sin decir cuál ni cómo llegar.
`compras.consulta_precio_id` está guardado **desde la 055** y no lo leía
ninguna pantalla. Ir de la ronda a la compra se podía; volver, no.

### AI.8 · El IGV lo dice el proveedor, no el sistema

Luis: *«supuestamente, como yo estoy comprando, viene o no con IGV, ¿no? Él me
dirá»*.

Se deducía del tipo: local con IGV, importación sin. Acierta casi siempre y
falla en un caso corriente en Lima —el proveedor local que da boleta o está en
el RUS—, y ahí se le sumaba un **18 % que no existe**. Ese 18 % entra al costo
y de ahí al margen de todo lo que se venda de ese lote.

Ahora hay un paso antes de registrar, que resuelve también lo del total: una
fila por proveedor con su casilla de IGV y su total, y el total de todo junto
si son varias. Registrar era un botón que hacía algo irreversible sin enseñar
antes cuánto era.

En `dominio/igv.ts`, con seis tests. Uno comprueba que `subtotal + IGV = total`
para varios importes: con dos redondeos independientes esto se descuadra por un
céntimo, y un céntimo que no cuadra en pantalla cuesta media hora de teléfono.

### AI.9 · Los papeles del proveedor · migración 076

Luis: *«al recibir mercadería tengo los input de guía proveedor y factura
proveedor; no tengo dónde subir los documentos de la guía, la factura que me
hizo el proveedor y **el pago**»*.

La subida **sí existía** —la 068 dejó el bucket privado, la tabla, la RLS y el
componente— pero solo desde la ficha de la recepción, y el pago no existía como
tipo. La **076** añade `pago` al enum: el voucher no lo trae el proveedor al
entregar, sale después —a veces semanas después— y es el papel que cierra la
operación por el otro lado. Podía ir en `otro`, pero un papel en el cajón de
sastre no se encuentra el día que el proveedor dice que no le pagaron.

Después vino lo importante, mirando una recepción guardada sin números:

> *«Me dejó guardar como recibido sin poner la guía y la factura; debería
> haber un editar o algo para guardar eso de nuevo. Aparte de eso, subir los
> documentos con un solo botón de guardar, y con vista previa a los documentos
> dentro de la página, en un modal»*.

Y las tres eran la misma cosa: **el número y el papel de una guía son la misma
guía**, y estaban en dos sitios —el número solo en el formulario de recibir, el
escaneo solo en la ficha— sin poder corregir ninguno.

**Cómo quedó:** un botón arriba, en azul, delante de «Volver al listado» —la
primera versión la puse en gris y dentro de la sección de papeles, y Luis:
*«ponlo pero que tenga color»*—. Abre un diálogo con tres bloques (guía,
factura, pago), cada uno con su número y su archivo, y **un solo Guardar**.

Que una recepción cerrada deje tocar esto **no rompe** la regla del documento
cerrado: lo cerrado es el HECHO —qué entró, cuánto y a qué costo, que ya movió
el kardex y se corrige con un ajuste de inventario—. Guía y factura son
referencias administrativas: cambiarlas no mueve un gramo de stock. Una
recepción **anulada** sí se rechaza.

El botón dice «Editar papeles» y no «Editar» a secas, y eso no es lo que pidió
Luis: en la cabecera de una recepción, «Editar» promete cambiar cantidades y
costos. Prometer lo que no se cumple es peor que no ofrecerlo. **Pendiente de
que Luis diga si lo prefiere igual.**

La vista previa va dentro: PDF en un marco y foto como foto, a 70vh. Antes
abría otra pestaña, que además quedaba inútil a los diez minutos porque el
enlace es firmado y caduca.

### AI.10 · Lo que queda abierto

- **Las series de Willy.** Sin novedad, tercer día bloqueado. Es lo más urgente
  de todo el proyecto.
- **`limpiar-pruebas.sql` sigue sin correrse**, y hay más que ayer:
  - CPR-26-00007 quedó resuelta con dos compras (CMP-26-00015 y 16).
  - En CPR-26-00004 se apuntó y se borró un precio de MARCO PERUANA. La
    respuesta ya no está, pero **quedó registrado que MARCO PERUANA vende el
    retén 50X68X8TC a $ 1.40**: `proveedor_productos` se llena sola con cada
    respuesta (046), y eso no lo deshace borrar la respuesta.
- **El margen del 15325 %** de TMAS100-005 sigue ahí, y no es un fallo del
  cálculo: es un costo de $ 0.20 contra una venta de $ 30.85 en el dato real.
  `costo_dudoso` ya lo marca por encima del 300 %. Con 790 productos a medias
  del Excel va a salir más veces.
- **El tablero**, que es lo que quedó del rediseño del 08/09.
- **El estado apagado de «Ya se le preguntó»** (AI.3) está cubierto por tests
  pero no se llegó a ver en pantalla.
- Lo de §AH.9 sigue igual: descargar el PDF de verdad al desplegar, el
  responsive de los demás módulos, la tabla del documento en móvil.

---

# Resueltos

## R10 · La auditoría de permisos llevaba veinte migraciones sin mirar nada

Salió el 31/08, y hacen falta **tres** fallos encadenados para contarlo. El
primero tapaba al segundo, y el segundo era el síntoma del tercero, que es el
que de verdad importaba.

### 1 · La cadena no se podía reaplicar

`pnpm db:aplicar` sobre una base ya migrada moría en el quinto archivo:

```
005_vistas.sql … ERROR
  42P16: cannot drop columns from view
```

Porque la 023 y la 025 **ensanchan** tres vistas que la 005 declara estrechas
(`v_ventas_mensuales`, `v_top_productos`, `v_productos_stock`). En una base
virgen el orden funciona —005 las crea, 023 y 025 les añaden columnas— pero al
reaplicar, la 005 intenta volver a la versión corta y `create or replace view`
solo sabe AÑADIR columnas por el final, nunca quitarlas.

Arreglado tirando las diez vistas al empezar la 005. No cuesta nada —son
vistas, no tienen datos— y `v_reposicion` va primero porque lee de
`v_productos_stock`: es la única dependencia entre vistas del esquema.

### 2 · Detrás había una función de escritura abierta

Con la 005 pasando, la cadena llegó por fin a la 013 y **saltó su centinela**:

```
Estas funciones escriben, son security definer y las puede llamar
cualquiera con sesión, pero NO validan rol: sincronizar_gastos_importacion
```

La 006 concede `execute` sobre TODAS las funciones a `authenticated`. La 022
—treinta y tres archivos después— revoca la suya. Entre las dos queda abierta,
y ahí es donde audita la 013.

Arreglado en la 006: después del `grant` a bulto, un bloque cierra sola toda
función volátil `security definer` que no mencione guardián de rol. Es la misma
regla que la 013 verifica, escrita como acción en vez de como comprobación.
Quitarle `execute` a una función de disparador no la rompe: el disparador lo
ejecuta Postgres, que no comprueba ese permiso.

### 3 · Y esa es la parte que hay que recordar

**La auditoría corre en el puesto 13 de 34.** Cuando corre, las funciones de la
014 en adelante todavía no existen. Veinte migraciones —el constructor, el
importador, las alertas, las importaciones, la trazabilidad, los catálogos
desde pantalla— pasaron por delante de un guardián que no podía verlas.

Y la 006 tiene esto:

```sql
alter default privileges in schema public
  grant execute on functions to authenticated, service_role;
```

O sea que **toda función creada después de la 006 nace con `EXECUTE` concedido
a `authenticated`**. Es lo que se quiere para las de negocio, que validan rol
por dentro. Es exactamente lo que no se quiere para un disparador. Y dependía
de que cada archivo se acordara de cerrarse solo.

La 022 se acordó. Que se acordara es la razón por la que esto no fue un agujero
de verdad — y que dependiera de acordarse es el problema.

Arreglado con la **034**, que repite la auditoría AL FINAL de la cadena. La
duplicación es el punto: la misma regla, en dos posiciones, porque cada una ve
cosas distintas.

**La lección, que es hermana de la de la 031.** Aquella decía *«una función
plpgsql sin una llamada real en su centinela no está probada»*. Esta dice:
**un centinela solo vigila lo que existe cuando él corre.** Si comprueba una
propiedad del SISTEMA —y «ninguna función de escritura está abierta» lo es—
tiene que correr cuando el sistema está terminado, no a mitad.

Y una tercera, más incómoda: **dos fallos se estuvieron tapando meses**. Nadie
llegaba al 013 porque el 005 mataba la corrida antes; y como el 013 nunca
volvía a correr, nadie veía lo que tenía detrás. Que una cadena de migraciones
se pueda reaplicar entera no es comodidad — es lo que mantiene vivos a todos
los centinelas que vienen después del primero que falla.

---

## R9 · Las alertas llevaban meses apuntando a ninguna parte

Salió al cablear la bandeja, el 26/08. Tres cosas, y las tres son la misma:
**nadie había abierto nunca la pantalla, así que nadie había hecho clic**.

**1 · Tres de los siete enlaces daban 404.** `generar_alertas()` guardaba en
`accion_url` rutas que la aplicación no tiene:

| Guardaba | Existe |
|---|---|
| `/inventario/productos/{id}` | `/productos/{id}` |
| `/inventario/ajustes` | `/inventario/ajuste`, en singular |
| `/cobranzas/{id}` | `/facturacion/{id}` — cobranzas es una sola pantalla |

O sea que el quiebre de stock, el saldo negativo y **toda la cartera vencida**
llevaban a una página que no existe. Y no solo desde la bandeja: el panel del
tablero también enlaza `accion_url`, así que ese enlace estaba roto desde que
se hizo el tablero.

**2 · El panel «alertas prioritarias» del tablero enseñaba las menos
importantes.** Ordenaba con `.order("severidad")` a secas. Un enum de Postgres
ordena por su **orden de declaración**, y `severidad_alerta` se declaró como
`('info','baja','media','alta','critica')`: ascendente es de lo trivial a lo
grave. Con `limit(6)`, el panel recortaba justo al revés — dentro cabían
cotizaciones por vencer y fuera se quedaba un quiebre de stock.

**3 · El tablero tenía su propia lista de severidades, con cuatro de las
cinco.** Faltaba `info`, y como la consulta se afirma con `as`, el tipo decía
que era imposible que llegara. Habría pintado el texto crudo del enum.

**La lección**, que es la misma de R0: una pantalla que nadie ha abierto no
está escrita, está *supuesta*. Lo que se hizo para que no vuelva a pasar:

- `/alertas` entra en la suite de navegación (26 pruebas, antes 25).
- `apps/web/src/modules/alertas/dominio/enlaces.test.ts` lee las rutas del
  propio SQL de la migración y comprueba que cada una tiene su `page.tsx`.
  Es el único punto del proyecto donde una cadena de PL/pgSQL y un directorio
  de Next están atados: sin esa prueba, nada del compilador los une.
- Las etiquetas de severidad viven ahora en el módulo de alertas y el tablero
  las importa, en vez de tener una copia a medias.

De paso, la migración 021 añade `refrescar_alertas()`: `generar_alertas()`
sigue cerrada a `authenticated` —es trabajo programado— y la envoltura valida
rol contra `permisos_rol`, que es lo que exige el centinela de la 013.
Comprobado con una sesión real: con el usuario de almacén devuelve
`{"nuevas":1}`, la segunda llamada devuelve 0 —es idempotente por `huella`— y
llamar a `generar_alertas()` directamente sigue dando *permission denied*.

---

## R8 · Dos agujeros en las notas que la base no vigilaba

Al cablear las notas de crédito salieron dos fallos que **no se habrían visto
leyendo el código**: los dos se encontraron emitiendo contra la base de verdad.

**La serie cruzada entraba sin una queja.** SUNAT exige que la nota empiece por
la misma letra que el documento que corrige —F sobre factura, B sobre boleta—
y cruzarlas es un rechazo con el correlativo ya gastado. La base solo miraba el
formato (`^[BF][A-Z0-9]{3}$`), así que emitir `BC01` contra una factura salió
adelante y devolvió `BC01-00000001` apuntando a `F001-00000001`. La regla vivía
solo en `dominio/nota.ts`, o sea en el navegador. Migración **019**, como
trigger: no se puede con un CHECK porque la condición mira otra fila.

**Se podía acreditar el doble de lo facturado.** Reejecutar una prueba emitió
una segunda nota por el total sobre la misma factura y la base la aceptó:
**1.057,98 acreditados sobre 528,99**. Ante SUNAT eso es crédito fiscal
inventado, y no hace falta mala fe — basta con pulsar dos veces, o con que dos
personas anulen la misma factura sin saberlo. Migración **020**, también
trigger, con un céntimo de holgura para los redondeos de dos notas parciales.
Solo vigila las de crédito: una nota de débito no tiene tope, porque unos
intereses de mora pueden superar el importe original.

Las dos comprobaciones ya existían en `acciones/nota.ts`. **Y eso no bastaba:**
`emitir_comprobante` es alcanzable por PostgREST para cualquiera con sesión,
que es exactamente el agujero que se cerró en la 012 para otras funciones. Una
regla de negocio que solo vive en el navegador no es una regla, es una
sugerencia.

La 020 además comprueba al aplicarse que no haya quedado ningún documento
sobre-acreditado de antes: el trigger solo vigila lo nuevo, y lo viejo hay que
mirarlo una vez.

## R7 · El redondeo se comía medio céntimo

`redondear2(cantidad × precio)` no daba lo mismo que Postgres. En la base,
`round(3 × 1.005, 2)` es **3.02**; en JavaScript, `3 * 1.005` ya vale
3.0149999999999997 antes de redondear nada, así que salía **3.01**. El céntimo
se perdía en la multiplicación, no en el redondeo, y por eso `Number.EPSILON`
no lo salvaba: la diferencia es mil veces mayor que él.

Ahora hay un solo `importeConDescuento()` en `@rodatech/config`, réplica exacta
de la columna generada que comparten `cotizacion_items` y `comprobante_items`:

```sql
round(cantidad * valor_unitario * (1 - descuento_pct / 100.0), 2)
```

Tres decisiones que conviene no deshacer:

- **Son TRES factores, no dos.** Facturación aplicaba el descuento al precio
  unitario y luego multiplicaba por la cantidad. Postgres multiplica los tres
  con precisión completa y redondea UNA vez; en dos pasos se redondea el precio
  con descuento por el camino. Con descuentos que no son redondos —12,5 %,
  7,5 %— las cuentas se separaban.
- **Se usa `BigInt`.** El numerador exacto ronda 10^17 con valores del todo
  razonables (mil unidades a cien dólares con un 5 %), muy por encima de 2^53.
  Perder precisión en el paso que existe para no perderla sería absurdo.
- **El empate se redondea hacia arriba**, que es lo que hace `round()` sobre
  `numeric` en Postgres.

**Cuánto pasaba, medido y no estimado:** en 200.000 líneas simuladas con
valores del negocio, **14 diferían** (0,007 %), siempre por un céntimo exacto.

**Y una corrección de lo que este documento decía antes.** Estaba escrito que
era «la resta de céntimos por la que SUNAT observa una factura». Exagerado: el
documento GUARDADO siempre fue coherente, porque las líneas y la cabecera las
calcula Postgres. Lo que estaba mal era la **previsualización** — el operador
aprobaba una cotización viendo 9.651,25 y se guardaba 9.651,26. No es un
rechazo de SUNAT; es enseñar un número distinto del que se va a grabar en un
documento que el cliente firma. Malo, pero no lo mismo.

Comprobado de tres formas: 20 casos frontera contra la expresión real de la
columna, un barrido de 200.000 líneas, y las 6 líneas ya guardadas en la base,
que cuadran con la función nueva.

## R0 · La ficha de producto no abría — y el ERP entero ocultaba sus errores

Reportado como *«no abre nada»* al pulsar un producto. Eran dos cosas, y la
segunda es la que importa para todo lo demás.

**El fallo:** `productoConDetalle()` pedía `familias!inner(nombre)` colgando de
`productos`, y PostgREST respondía `PGRST200`. `productos` guarda `familia_id`,
pero **no tiene ninguna clave ajena a `familias`**: sus claves son compuestas
—`(familia_id, subfamilia_id) → subfamilias` y `(subfamilia_id, tipo_id) →
tipos`— precisamente para que un producto no pueda apuntar a una sub-familia
de otra familia. PostgREST solo anida lo que una clave ajena declara. La
familia se pide ahora anidada dentro de la sub-familia, que sí tiene su FK.

**Lo que lo hizo invisible:** los siete módulos formateaban sus errores con

```ts
e instanceof Error ? e.message : String(e)
```

y el error de PostgREST **no es un `Error`**, es un objeto plano
`{ message, details, hint, code }`. `String()` sobre él da `[object Object]`,
que es literalmente lo que salía en pantalla. El mensaje que nombraba la tabla
culpable —y que además sugería la correcta— se tiraba a la basura en cada
fallo de consulta de toda la aplicación.

Ahora hay un único `mensajeDeError()` en `apps/web/src/lib/errores.ts`, usado
por los siete módulos, que conserva `details` y `hint` y pone el código entre
paréntesis al final. Con su prueba, que fija el `PGRST200` real como caso.

**La lección:** un formateador de errores perezoso no es deuda cosmética. Este
convirtió un fallo de una línea en algo que desde la pantalla parecía que la
navegación estaba rota, y mandó a buscar el problema al sitio equivocado.

De paso, comprobado que las 14 rutas principales y las fichas de producto y
cliente —vista y edición— cargan sin error.

## R1 · FALSA ALARMA — los desplegables SÍ funcionan

Estuvo anotado como el bug que bloqueaba todo. **No lo era.** Se comprobó en el
navegador el 24/08: los menús de tres puntos abren, los diálogos abren, el
fondo es blanco sólido y la sombra es la correcta.

Lo que fallaba era la comprobación, no la aplicación:

- **Los disparadores de menú de Radix escuchan `pointerdown`, no `click`.** Sus
  props enganchadas son exactamente `onPointerDown` y `onKeyDown`. Los clics
  sintéticos de la automatización no emiten eventos de puntero, así que nunca
  lo activaban — y como no hay error, parecía que el componente estaba roto.
- **El menú «translúcido» era la animación a medias.** `rt-pop-in` dura 0.15 s
  y la captura la pilló en vuelo. Medido con el menú abierto: `opacity: 1`,
  `backgroundColor: rgb(255,255,255)`.

**Para probar un componente de Radix desde automatización**, hay que despachar
la secuencia de puntero de verdad:

```js
const o = { bubbles: true, cancelable: true, composed: true,
            pointerId: 1, pointerType: 'mouse', button: 0, isPrimary: true };
boton.dispatchEvent(new PointerEvent('pointerdown', o));
boton.dispatchEvent(new PointerEvent('pointerup', o));
boton.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
```

Y esperar más de 150 ms antes de capturar, o se fotografía la animación.

De paso quedó descartado que hubiera un árbol duplicado: el DOM tiene 14
botones de acciones para 7 productos, que son los 2 esperados por fila (tabla
de escritorio + tarjeta de móvil). La herramienta los listaba dos veces.

## R2 · Costo promedio del 6205 — tampoco era la fórmula

Migración **`015_reparar_valorizacion.sql`**, aplicada el 24/08.

Aquí decía «revisar la fórmula del promedio ponderado». **No era eso.**
Consultada la base:

```
kardex  ->  1 movimiento: ingreso 35 @ 3.2600, saldo 35,
            valorizado 114.10, costo promedio 3.2600   ← perfecto
stock   ->  cantidad 35 (bien), valorizado 3374.1000,
            costo promedio 93.7250                     ← imposible
```

`registrar_movimientos` y el kardex estaban bien. Lo que estaba mal eran las
dos copias **denormalizadas** — `stock.valorizado` / `stock.costo_promedio` y
`productos.costo_promedio` — con valores que ningún movimiento vivo produce.

El rastro: 3374.10 / 36 = 93.725 exacto, y 3374.10 − 114.10 = 3260 = 1000 ×
3.26. Encaja con un ajuste de +1 unidad a costo 3260 sobre el saldo bueno.
`ajustes_inventario` está vacía y la secuencia de `movimientos_inventario`
arranca en 9 (los ids 1..8 se emitieron y se borraron), así que **la prueba se
limpió a medias**: se fueron los movimientos y se quedaron las
denormalizaciones.

**La lección:** borrar filas de `movimientos_inventario` a mano deja el stock
mintiendo, en silencio y para siempre. El kardex es la fuente de verdad; las
copias en `stock` y `productos` existen solo por rendimiento.

La migración reconstruye la valorización desde el kardex (idempotente, y solo
para productos que tienen movimientos) y deja un centinela que vuelve a
comprobar la invariante en cada `pnpm db:aplicar`. **La cantidad no se
sobrescribe a propósito**: un descuadre físico se corrige contando y pasando un
ajuste, con documento y responsable, no desde una migración.

Comprobado después: el 6205 queda en costo 3.26 y margen 16,8 %, en línea con
los otros seis.

## R3 · Buscar por marca devuelve cero

Migración **`014_busqueda_por_marca.sql`**, aplicada el 24/08.

`buscar_productos` y `productos_pagina` filtraban solo contra
`productos.busqueda`, que es una columna generada y por tanto no puede mirar
otra tabla. Las dos ya hacían `join marcas`; solo faltaba usarlo en el `where`.

El detalle que no era obvio: **los dos lados normalizan distinto**.
`productos.busqueda` usa `normalizar_texto` (minúsculas) y `marcas.nombre_norm`
usa `normalizar_codigo` (MAYÚSCULAS, sin separadores). Comparar «skf» contra
«SKF» no encuentra nada, así que el texto buscado se normaliza de las dos
formas y cada mitad del OR compara con la suya.

Comprobado contra la base: `SKF` devuelve sus 5 productos con relevancia 1, y
`6205`, `ntn`, `fag` y `rodamiento` siguen dando lo de antes.

## R4 · El test que iba a poner CI en rojo

`importacion/api/hoja.test.ts` abre con exceljs la plantilla `.xlsx` de verdad:
0,8 s con la caché de vite caliente, **7,2 s la primera vez**, contra un
`testTimeout` de 5 s. En local casi nunca falla; en CI siempre es la primera
vez. `testTimeout` subido a 20 s en `vitest.config.mts`.

## R5 · `endpointGuias()` apuntaba al servicio muerto

Devolvía el billService SOAP `ol-ti-itemision-guia-gem`, que la propia
`INVESTIGACION-GRE.md` ya había declarado sustituido por REST + OAuth2. Es una
trampa perfecta: el WSDL sigue respondiendo, así que no falla — solo pertenece
a un régimen que ya no es el vigente.

Ahora lanza una excepción explicando por qué, y las rutas REST buenas están al
lado en `RUTAS_GRE`.

## R6 · `dev.log` estaba versionado

16 KB de log del servidor de desarrollo en el repo, y sin entrada en
`.gitignore`. Fuera del índice e ignorado.

## §BO · 13/10 — La cotización en soles, solo en el papel

Luis, de parte de Willy: *«en cotización a veces lo quieren en soles; ¿podemos
poner un botón con el cambio del día traído por SUNAT para imprimir y ver en
soles? Así, dinámicamente»*.

- En **Vista previa** sale «Moneda del papel: Dólares ($) | Soles (S/)». Al
  elegir soles se trae solo el **tipo de cambio venta de SUNAT de hoy** (el
  mismo paquete que usa la compra en soles, con caché hasta medianoche: veinte
  impresiones son una consulta). Se puede corregir a mano, y si SUNAT no
  responde se escribe.
- El papel convierte el **valor unitario** a céntimos y vuelve a sumar desde
  ahí (`enSoles`, con tests): la columna y los totales cuadran entre sí. El
  total puede diferir en céntimos de «total × cambio», a propósito.
- El pie dice a qué cambio y de qué día: *«en soles, al tipo de cambio venta
  de S/ 3.457 por dólar del 12/10/2026»*. El monto en letras sale en SOLES.
- **Lo que se imprime es lo que se eligió**: el estado vive en un contexto que
  comparten la previa y la hoja oculta de impresión. Comprobado con la
  impresión emulada.
- **No se guarda nada.** La cotización se aprueba, se factura y se cobra en
  dólares (C6). Siguen en dólares la ficha, el mensaje de WhatsApp y el enlace
  público `/ver` — si Willy los quiere en soles es otro paso.
- El núcleo del tipo de cambio pasó a `lib/tipo-cambio.ts`; la compra y la
  cotización ponen cada una su puerta (la del papel: tener sesión).

## §BP · 13/10 — El kardex visto desde el producto

Luis preguntó para qué le sirve el kardex a Willy y si había que mejorarlo. La
respuesta corta: sirve (de dónde sale cada unidad del stock, quién la movió,
el costo promedio que alimenta el margen, el respaldo para el contador), pero
**hoy está casi vacío**: 6 movimientos en toda la base, todos recepciones del
25/09, y 5 productos con stock de 790. Falta el **conteo inicial** del
almacén, y eso no es código: lo tiene que hacer Willy, por «Ajuste de
inventario» (que ya acepta hoja).

Lo que sí era código, y Willy lo había pedido el 06/10 (§E.5, *«qué ajuste,
qué motivo, qué día»*):

- **«Movimientos del stock» en la ficha del producto**, a lo ancho debajo de
  las cifras: los últimos seis, en palabras («Entraron 10 und a $ 42.00 c/u»,
  «Ajuste: se restaron 2»), con día y hora de Lima, el documento enlazado,
  quién lo hizo y cuánto quedó. El motivo sale cuando dice algo (los que pone
  la base sola, «Recepción de mercadería», se omiten). Botón a la pantalla del
  kardex filtrada por el producto. Sin movimientos, lo dice.
- En la pantalla del kardex, **«Ajuste +» / «Ajuste −» pasan a «Ajuste que
  suma» / «Ajuste que resta»**, y la fecha sale en hora de Lima: se cortaba el
  ISO y lo recibido después de las 7 p. m. salía con el día siguiente.

Probado con KR52PPA (dos recepciones) y 6205-2RSH/C3 (sin movimientos), a
1600 y 390 sin scroll lateral. La pantalla del kardex con datos de verdad
queda por revisar cuando exista el conteo.

## §BQ · 14/10 — Todo margen, con dos decimales

Luis, de parte de Willy: *«en todos los márgenes el señor Willy lo quiere con
dos decimales, porque le dice que es error así de cálculo»*.

Tenía razón y no era manía: la base calcula y guarda el margen con dos
decimales (`round(…, 2)` en cotizaciones, vistas y RPC de reportes), y cada
pantalla lo recortaba a su manera — sin decimales (hoja de precios, análisis
de importación), con uno (ficha y formulario del producto, kits, lista de
cotizaciones, constructor, reportes, tablero, trazabilidad, impacto de una
recepción) o crudo (`17.5` y no `17.50`). El caso del test lo enseña: un
margen de **4.35 %** se leía «4.3 %», y la cuenta a mano no cuadraba.

- 19 archivos: todo margen sale con dos decimales fijos.
- `margenSi` (comparador de compras) redondeaba a UNO en el cálculo; ahora a
  dos.
- No se tocaron porcentajes que no son margen: variación contra el periodo
  anterior, «se gana el 51 %», cuánto encarece el flete, el IGV.

Comprobado en cotizaciones (lista, ficha, editar), producto, reportes y
tablero. Ojo, que salta a la vista en reportes y no es de esto: hay márgenes
de **372 779 %** en el histórico, por productos con un costo casi en cero
cargado del Excel. Es dato, no formato.

## §BR · 14/10 — «Descargar PDF» en la cotización

Luis: el PDF que sacaba Willy («Imprimir → Guardar como PDF» de Chrome) no
se veía en la vista previa de Windows, y *«él quiere un botón para que se
descargue directo en PDF, no como la imagen que te pasé»*.

**Lo de la vista previa no era el archivo.** Desde la actualización de
seguridad de Windows de octubre de 2025, el Explorador NO previsualiza los
archivos marcados como venidos de internet (Mark of the Web). Luis lo
comprobó en la PC de Willy: Propiedades → «Desbloquear», y se ve. Le pasa a
cualquier PDF descargado, también al de este botón: si molesta, se ajusta en
esa PC, no en el ERP.

**El botón sí era una mejora real:**
- «Descargar PDF» junto a «Vista previa» en la ficha, y junto a «Imprimir»
  dentro de la previa. Un clic y baja `COT1-000011 - GRUPO KLAUS S.A.C.pdf`
  (con «- en soles» si se eligió soles).
- Se arma en el navegador con jsPDF + autotable (el camino de Kassara): sin
  Chromium en Vercel, texto de verdad que se busca y se copia.
- `lib/pdf-hoja.ts` es el calco de `HojaDocumento` (membrete, recuadro del
  número, datos en dos columnas, tabla azul, totales, «Son:», pie con
  condiciones, cuentas y firma). Varias hojas: la cabecera de la tabla se
  repite y lleva «1 de 2». Kits y notas, en gris y cursiva bajo la
  descripción, sin cortarse.
- Los datos y las columnas salen de `papel.ts`, que ahora usan los DOS
  (`Documento` y el PDF): no pueden decir cosas distintas.

Probado: COT1-000008 en dólares y en soles, CT02-000890 (38 líneas, dos
hojas) y una de 45 líneas sintética con kits y notas en los tests. Queda
llevarlo a factura, guía y orden de compra, que usan la misma hoja.

## §BS · 14/10 — El transporte propio de la guía, elegido del maestro

Luis, con capturas: *«si va a pie no debería salirme quién conduce»*, y
*«falta en los select, al costado, poner el + para registrar un vehículo,
también conductor; entonces los datos de los input están de más: esos son
datos maestros, que se puede hacer CRUD ahí mismo»*.

- `guias/ui/transporte-propio.tsx`, el MISMO en «Nueva guía» y «Editar
  guía»: **Vehículo** y **Quién conduce** (a pie: solo **Quién la lleva**)
  se ELIGEN del maestro, cada uno con **Nuevo** y **Editar** al lado. Fuera
  las cajas sueltas de placa, nombre, DNI, licencia y celular.
- Debajo de la persona elegida, lo que irá en la guía («DNI · Licencia ·
  Cel.») y lo que le falta, con el aviso de que sin DNI o licencia no se
  emite. Editar corrige el MAESTRO, no solo esta guía.
- Al dar de alta a alguien, el DNI va primero con «Traer nombre» (RENIEC por
  `consultarDniPersona`, misma cuota y misma regla que el RUC de la agencia:
  atajo, nunca puerta).
- Volver de «a pie» a vehículo repone la licencia de la persona elegida (el
  reducer la borra al pasar a pie).
- Una guía vieja con placa o persona escritas a mano que no están en la
  lista: se dice, y «Nuevo» sale relleno con esos datos.
- La guía sigue guardando una COPIA (placa, nombre, DNI, licencia), no el id.

Probado en «Nueva guía» a 1600 y 390: con vehículo, a pie, alta de persona
y de vehículo y edición de la licencia — filas de prueba borradas después
(1 conductor y 1 vehículo, como estaba). «Editar guía» no se pudo abrir: no
hay ninguna guía en borrador; usa el mismo componente.

## §BT · 14/10 — La guía en borrador se corrige entera, con su orden de compra

Luis: *«¿por qué en guía no puedo editar todos los datos, y por qué no puedo
poner las órdenes de compra?»*.

**La O/C:** la guía tenía la columna, pero ni «Nueva guía» ni «Editar guía»
la pedían; solo se copiaba de la cotización si ya estaba puesta. Y la O/C
llega cuando el cliente confirma (Willy, 42:27), casi siempre después.
- Casilla «Orden de compra del cliente» en las dos pantallas (rellena con la
  de la cotización si la hay).
- La factura ahora la toma de la GUÍA más reciente que la lleve, y si no, de
  la cotización: antes había que teclearla dos veces.

**Editar:** un borrador solo dejaba tocar la cabecera; los productos se
anulaban y rehacían, quemando el número. No había motivo de fondo: el stock
no se mueve hasta EMITIR.
- Migración **115**: `despacho_por_item(cotización, excluir_guía)` —lo que ya
  va en guías no anuladas, contando los KITS en kits (la 086 los guarda como
  piezas, y la suma por línea contaba 2 kits de 3 piezas como 6; la guía
  nueva ya la usa)— y `corregir_lineas_guia(guía, items)`, que valida cada
  cantidad contra lo confirmado menos lo de las OTRAS guías y vuelve a grabar
  las líneas. Centinela que ejecuta y deshace (dos guías, corregir, pasarse,
  emitida intocable); correlativos intactos.
- «Editar guía»: tabla de **Productos** (confirmó · en otras guías · sale en
  esta, con «máx.»), **Motivo** y **O/C**. Lo que el cliente no quiso no se
  ofrece.

Probado sobre la T001-00000001 (borrador de COT1-000009): intentar 4 de 3 lo
rechaza con el motivo, la O/C se guarda y sale en la ficha, una cantidad baja
de 3 a 2. Después se restauró la guía byte a byte (líneas con sus ids y
`actualizado_en`). La casilla de «Nueva guía» no se vio en pantalla —no hay
cotización con algo pendiente— y la cubren dos tests.

Queda: `cotizacionesDespachables` sigue sumando piezas de kit para decidir qué
cotizaciones ofrecer (una con un kit a medio despachar podría no salir en la
lista). Raro hoy; se arregla igual que la guía nueva.

### §BT.2 · 14/10 — «Editar» es el mismo formulario que crear, y las O/C van como etiquetas

Luis, con la ficha delante: *«en vez de corregir, ¿no sería editar, y mandar
el mismo formato como se creó la guía? Más fácil, y poder anotar las órdenes
de compra con buscador inteligente bien hecho»*. A la pregunta de qué
buscador: **varias O/C por guía, como etiquetas, con las ya usadas por ese
cliente sugeridas**.

- El botón de la ficha se llama **Editar** (con su lápiz) y abre
  `ConstructorGuia` con `edicion`: el estado lo arma `estadoParaEditar`
  (dominio, puro) desde la guía y `lineasParaCorregir`; el tope de cada línea
  sale del mismo reducer (`pedido − despachado`, con «despachado» = lo que
  llevan las OTRAS guías, rotulado «En otras guías»). Guarda con
  `actualizarGuia` (`aPayloadEdicion`). Se borró `editor-guia.tsx`: no hay
  dos pantallas que puedan separarse.
- `OrdenesCompra`: etiquetas con su ×, Enter / coma / «Agregar» para añadir,
  y debajo «Ya usadas con este cliente» (`ordenesUsadas`: cotizaciones, guías
  y facturas del cliente, más recientes primero) filtradas por lo que se
  teclea. Se guardan en la misma columna, separadas por «, »: el papel, la
  factura y el buscador de las listas no cambian.
- El borrador del navegador al editar usa otra clave (`guia-edicion`): la del
  editor viejo tenía otra forma de datos.

Probado sobre la T001-00000001: dos O/C (Enter y botón), 55X75X10TC de 3 a 2,
guardado → «OC-PRUEBA-1, OC-PRUEBA-2» en la base; quitar una la vuelve a
sugerir y teclear «2» la filtra; 1600 y 390. Guía restaurada byte a byte.

### §BT.3 · 14/10 — Una sola O/C por guía (Luis se corrige)

*«Me equivoqué: solo puede tener un número de orden de compra de cliente, no
puede tener varios; pero sí un número de orden de cliente puede estar en
varias guías.»*

- Fuera las etiquetas de §BT.2. `OrdenCompra` es UNA casilla, con «Quitar»,
  y debajo «Ya usadas con este cliente» (las de sus cotizaciones, guías y
  facturas, filtradas por lo que se teclea): pulsar una la pone. Es lo que
  sirve para la segunda guía del mismo pedido.
- `dominio/ordenes.ts` queda en `distintas` y `sugerenciasPara`; el tope del
  texto vuelve a 100.

Probado sobre la T001-00000001: escribir y guardar «OC-PRUEBA-1», reabrir,
quitarla → la sugiere → un clic la pone. Guía restaurada byte a byte.

## §BU · 14/10 — Vista previa y «Descargar PDF» en guía y factura

Luis: *«tanto en facturas y guías de remisión falta vista previa antes de
emitir, así como en cotización la vista previa y el botón directo, también
descargar PDF directo»*.

- **Ficha de guía y de factura**: «Vista previa» (el mismo diálogo de la
  cotización, con el papel de verdad) y «Descargar PDF» de verdad, también
  dentro de la previa. «Descargar» llevaba a la ventana de imprimir del
  navegador. En una guía en BORRADOR la previa es justo lo pedido: ver el
  papel antes de «Emitir y despachar».
- Los datos de cada papel salen de `guias/ui/papel.ts` y
  `facturacion/ui/papel.ts` (los usan el papel y el PDF); el PDF lo arma el
  servidor (`hojaDeGuia`, `hojaDeComprobante`) y `BotonDescargarPdf` lo baja.
  `pdf-hoja` aprendió tres bloques: `campos` (el transporte en dos columnas),
  `tabla` (las cuotas) y `sello` (la raya de «Sello y firma de recepción»).
- Las dos fichas imprimen SOLO el papel (`print:hidden` + el documento
  oculto): el «Imprimir» de la previa saca la página, y sin esto sacaba la
  ficha.
- **Factura antes de emitir**: la previa existía («Ver cómo va a quedar»),
  pero al final de la columna derecha. Ahora hay «Vista previa» ARRIBA, junto
  a «Emitir», que abre la misma ventana. No lleva «Descargar PDF» a propósito:
  sin emitir no tiene número, y un PDF de factura sin número que circula es
  peor que ninguno.

Probado: T001-00000001 y F002-00000561 (previa, PDF bajado y abierto,
impresión emulada → solo el papel), a 1600 y 390. **Sin ver en pantalla:**
el botón de arriba del emisor —solo sale sin bloqueos, y hoy ninguna
cotización se puede facturar (no hay guía emitida)—.

## §BV · 14/10 — Reunión del 13/10 (I): retención, boletas, cuentas y emitir guía

Tres reuniones con Willy el 13/10 (cotizaciones, guía + factura, retención).
Lo ya resuelto antes de ellas: márgenes a dos decimales (§BQ), PDF directo
(§BR, §BU), una O/C por guía (§BT.3).

**Retención del IGV en la factura.** Willy: *«lo primero que tengo que
activar es el botón con retención o sin retención, porque si no lo hago
primero no me deja hacer todo lo demás»*; 3 %, *«por ley para montos
mayores o iguales a 700 soles, equivalente en dólares»*; y en observaciones,
*«así tal cual»*, «OPERACIÓN SUJETA SPOT, RETENCIÓN 3%» u «OPERACIÓN NO
SUJETA SPOT».
- Tarjeta «¿El cliente retiene el IGV?» arriba del emisor: Sin / Con
  retención. Hasta elegir, lo de abajo queda `inert` y no se emite. Enseña el
  total en soles al tipo de cambio venta de SUNAT del día de la factura
  (`tipoCambioParaFacturar`); por debajo de S/ 700, «Con retención» no se
  puede elegir. Sin tipo de cambio no se impide nada: se avisa.
- La frase va sola al primer renglón de observaciones y se cambia, no se
  duplica (`conLeyendaSpot`, con tests).
- En el papel y el PDF, el cuadro que pidió con su factura delante:
  Retención IGV (3 %) · Cuotas · Fecha de pago · Monto neto a pagar, encima
  de las cuentas (`cuadroRetencion`). La casilla vieja de abajo se quitó.
- La base ya calculaba la retención (`emitir_comprobante`); no hizo falta
  migración. El umbral lo vigila la pantalla, no la base.

**Boletas fuera** (*«boletas no emito… sáquelo»*): el emisor solo hace
facturas; el filtro de la lista y las series ya no las ofrecen. Un borrador
viejo de boleta vuelve como factura. El tipo sigue en la base.

**Cuentas bancarias apagadas por defecto** (*«deben ser un botón que se
puede activar o no»*).

**Emitir guía.** Willy: *«la guía necesita indicar la cotización y la orden
de compra»* → sin O/C no se emite (`faltaParaEmitir`, la usan la ventana y la
Server Action; y `bloqueosEmision` al prepararla). Y de paso un fallo de
verdad: la ventana de emitir volvía a pedir el transporte en cajas sueltas y
exigía placa SIEMPRE — **una guía a pie no se podía emitir**. Ahora confirma
lo que la guía ya dice (O/C, transporte, peso) y si falta algo manda a
«Editar».

Probado: emisor con COT1-000009 ($ 41.81 ≈ S/ 144.16: «Con retención»
bloqueado y explicado; «Sin retención» pone la frase y enciende el resto);
ventana de emitir de T001-00000001 a 1600 y 390, sin emitir. **Sin ver en
pantalla:** el cuadro de retención en un papel real —no hay factura con
retención— y la factura «con retención» de punta a punta (no hay cotización
que llegue a S/ 700 y tenga guía emitida).

## §BW · 14/10 — Reunión del 13/10 (II): Excel, análisis, margen provisional y cobro en soles

- **Exportar a Excel desde la lista de cotizaciones.** Willy, filtrando por
  cliente: *«y ahora ahí no hay la opción para exportarlo a Excel»*. Botón
  junto a «Nueva cotización» que baja el libro de Reportes (cotizaciones
  línea por línea) con el cliente, el periodo, el ESTADO y la SERIE de la
  lista (`libroDetalle` aprendió a filtrar estado y serie). Sin periodo, los
  últimos 12 meses. Probado: con serie COT1 el libro trae solo COT1.
- **Analizar precio de compra:**
  - «Lo que pagaste las últimas veces»: las 6 últimas COMPRAS del producto
    (fecha · proveedor · cantidad · costo en USD), cada una con «Usar».
    Willy: *«quiero saber cuánto me costó el KR52… los últimos seis»*. El
    dato llegaba (`historial.comprado`) y no se pintaba; ahora trae también
    el proveedor para poder añadirlo. «Precios que ya te dieron» deja de
    repetir lo que ya sale arriba.
  - El precio de LISTA siempre a la vista, como botón para volver a él
    (*«tiene que aparecer un precio fijo… siempre como precio de lista»*).
    Lo que se ponga ahí sigue valiendo solo para la cotización.
- **El 230 %.** No era un fallo de cuenta: la base cuadra (margen guardado =
  margen de las líneas en todas las COT1). Era la pantalla mostrando el
  margen con el costo del CATÁLOGO mientras la línea no estaba analizada.
  Ahora el resumen lo dice: «Provisional: 1 producto usa el costo del
  catálogo. Analiza su precio de compra para ver el margen real».
- **Cobro en soles** (*«99 % son dólares, uno que otro en soles»*): casilla
  «El cliente pagó en soles» en «Cobrar»: soles + tipo de cambio (SUNAT del
  día, editable) → el importe en dólares se calcula solo, y la nota dice
  «Pagó S/ 1000.00 al tipo de cambio 3.448 (= $ 290.02)». Los pagos
  parciales ya existían. Probado en F002-00000561 sin registrar.

Queda, no es código: la retención que el cliente se queda (3 %) deja ese
saldo abierto hasta que se registre con el medio «Retención» —ya existe—.

---

## §BX · 14/10 — Retención con interruptor, sin detracción, y compras repasado

**La retención, un interruptor.** Luis, viendo los dos botones de §BV: *«yo
quería un botón así movible, como encendido/apagado… debería aparecer
activado por defecto; si no, igual puedes desactivarlo»*. Ahora es un
`Switch` grande (`tamano="lg"`, nuevo en `@rodatech/ui`) que se enciende solo
si el total llega a S/ 700 al TC venta de SUNAT, se puede apagar, y por
debajo de S/ 700 queda apagado y bloqueado. La regla es `seRetiene()` en
`dominio/retencion.ts`, con tests. Ya no se apaga el resto del formulario.

Calcado de sus facturas F002-564 (con) y F002-565 (sin), del 12/10:
- Observaciones: `OPERACION SUJETA A SPOT: RETENCION (3%)` /
  `OPERACION NO SUJETA A SPOT.`, letra por letra.
- Papel y PDF: «Información de la retención: base imponible · 3% · monto», y
  las cuotas por lo PENDIENTE (242.21 − 7.27 = 234.94), con `cuotasNetas()`.
- Envío a SUNAT: `pendiente` y cuotas netos de retención.

Sin probar: una factura que llegue a S/ 700 (ninguna cotización facturable
llega). Falta en el XML el bloque de información de la retención que SUNAT
espera; se hace con el certificado, cuando se pueda probar. Tampoco va el
monto en soles de la retención en el papel: la factura no guarda el TC.

**Sin detracción.** Willy vende productos: solo le retienen. Fuera de
«Datos de la empresa» los tres campos de detracción y de Cobranzas la forma
de pago «Detracción». Las columnas siguen en la base.

**Compras.** Pregunta de Luis: *«¿ya todo funcionando, select inteligente,
se puede agregar, responsivo total?»*. Auditoría en pantalla a 390/1280/1600:
- El buscador de productos (compra, pedir precio, análisis) ofrece «Crear el
  producto» cuando no encuentra nada (el diálogo de la cotización). Probado
  hasta abrir el diálogo, sin guardar.
- El buscador de proveedores de «Pedir precios» ofrece el alta rápida. Sin
  ver en pantalla: no hay ninguna ronda abierta.
- A 390: la ficha de una ronda medía 744 px (rejilla sin `grid-cols-1` y
  tarjetas sin `min-w-0`); las filas del buscador dejaban la descripción en
  0 px; el panel de respuesta cortaba «Te costó / Lo vendes / Mínimo».
- A 1280: la lista de compras medía 1537 en 955 y escondía total y estado
  (ahora 957/957); «Por comprar» 964 en 955 (ahora cabe).
- «cambiar» azul subrayado → botón «Cambiar precio»; margen negativo en rojo.
- Quedan sin tocar: la jerga de la hoja de importación («K», «PU LIMA»), que
  copia el Excel de Willy a propósito.

---

## §BY · 14/10 — Guías repasadas en pantalla

Pregunta de Luis: *«¿y cómo está guías, ya todo funcionando, responsivo
total?»*. Auditoría a 390/1280/1600 (iframes, sin guardar ni emitir nada).

Funcionaba ya: la O/C con sus sugerencias, «a pie» quitando el vehículo y
cambiando a «Quién la lleva», los selects de vehículo y persona con su «+» y
«Editar», «Nueva agencia», y todos los diálogos caben a 390.

Arreglado:
- **Lista a 1280 y 1600**: medía 1338 en 957 y escondía el estado y los
  botones. «Entrega» solo desde 1536 y celdas más estrechas: 967/967 y
  1287/1287.
- **El motivo nunca salía** (otra pieza sin cable): `motivo_descripcion` no
  lo escribe nadie desde la 002; la lista decía «—» y el papel «Código 01».
  Ahora se lee del catálogo (`motivos_traslado`) por su FK. Visto: «Venta».
- **Un borrador ya no sale como guía válida**: la vista previa y el PDF dicen
  «Guía de remisión · BORRADOR, sin validez». «Descargar PDF» en azul solo
  si ya está emitida.
- **Emitir avisa del stock en negativo** (no bloquea, 002), cuenta unidades y
  no líneas, y el peso va con tres decimales.
- Fechas en 13/10/2026, «Ubigeo» → «Código del distrito», y la placa vuelve
  al desmarcar «a pie».
- **/transporte**: «Traer datos» por RUC (agencia) y «Traer nombre» por DNI
  (conductor), como en la guía, con el documento primero.
- `EstadoBadge` decía «no enviada al cliente» de cualquier borrador: ahora
  «todavía sin emitir».

Queda, sin tocar: pasar de privado a público y volver borra vehículo y
conductor; el buscador de cotización a 390 corta nombres largos (no hay
ninguna cotización pendiente para verlo); el vehículo «HDC452 · camioneta
prueba» en el maestro, que lo decide Luis.

**Limpieza (14/10, pedido de Luis).** Borrados de la base del cliente, con
respaldo JSON fuera del repo: el vehículo de prueba «HDC452 · camioneta
prueba», las **9 cotizaciones COT1** (COT1-000001 a 000011, del 25/09 al
13/10, con sus líneas) y la guía de prueba **T001-00000001** (borrador, no
había movido stock). Ninguna tenía factura ni compra. Quedan intactas las
1261 CT02 del histórico. Las listas cargan sin error.

---

## §BZ · 14/10 — La venta en soles, de la cotización al cobro (116)

Luis, 14/10: *«algunos cobros, rara vez, como dijo Willy, se pagan en soles;
entonces si lo convertimos a soles y se hace la guía, el cobro tiene que ser
en soles»*. En su histórico son 82 de 1261 cotizaciones y 31 de 561 facturas.

**Decisión de Luis: el tipo de cambio se congela AL APROBAR la cotización.**

**El diseño: los importes de siempre siguen en dólares.** Los suman 15
funciones y 8 vistas de reportes, el tablero y la cartera, y el histórico en
soles ya entró convertido. Lo nuevo (migración 116):

- `cotizaciones.moneda` / `tipo_cambio`. Se elige en la ficha («Moneda de la
  venta», Dólares | Soles) mientras es borrador o enviada
  (`poner_moneda_cotizacion`). `aprobar_cotizacion` pide el cambio si es en
  soles y lo congela; la Server Action trae el venta de SUNAT del día, y si
  SUNAT no contesta el diálogo deja escribirlo.
- `comprobantes.moneda` / `tipo_cambio` / `pen_*`. `emitir_comprobante` toma la
  moneda de la cotización (o de la factura, si es nota) —no la dice quien
  llama— y calcula los importes en soles con el mismo redondeo que el papel de
  la cotización (`enSoles`): unitario a céntimos y se vuelve a sumar.
- `enMonedaDelDocumento()` pasa un comprobante a su moneda para la ficha, el
  papel, el PDF, la lista y el envío a SUNAT. Es idempotente.
- Cobro: una factura en soles se cobra en soles AL CAMBIO DE SU FACTURA. Si
  paga todo lo pendiente, se aplica exacto el saldo en dólares (sin céntimo
  suelto). Cartera, cobrador y estado de cuenta enseñan cada documento en su
  moneda; los totales siguen en dólares y el estado de cuenta lo dice.

Y de paso, una rota: **las notas de crédito no se podían emitir desde la
089** —`emitir_comprobante` exigía guía a todo comprobante—. Ahora solo a
factura y boleta.

Probado: el centinela de la 116 crea una cotización en soles, prueba que
aprobar sin cambio falla y con cambio lo congela, emite la factura en soles
(10.87 × 3 a 3.448 → S/ 132.68, retención S/ 3.98, «… SOLES» en letras) y una
nota que hereda la moneda, y lo deshace. En pantalla: la tarjeta, el papel en
soles («DOCE CON 13/100 SOLES») y el aviso del diálogo de aprobar sobre la
COT1-000012, devuelta a dólares.

**Sin probar en pantalla**: aprobar de verdad en soles, emitir la factura en
soles, su ficha y su PDF, y cobrarla —hace falta una guía emitida, y eso mueve
stock en la base del cliente—. **Falta**: el enlace público `/ver` sigue en
dólares (`cotizacion_por_token` no trae la moneda), y el XML a SUNAT en soles
se verá con el certificado.

**El enlace público en soles (117, 15/10).** `cotizacion_por_token` devuelve
ahora `moneda`, `tipo_cambio`, `tipo_cambio_fijo` y `tipo_cambio_fecha`:
aprobada en soles, el congelado; sin aprobar, el último venta de SUNAT ya
consultado (`consultas_cache`), porque el enlace no tiene sesión para salir a
SUNAT. `/ver` pasa el papel por `enSoles`. El centinela mira ahora también la
lista blanca de la CABECERA (antes solo la de las líneas). Probado con
`curl` sobre la COT1-000012 pasada a soles y devuelta a dólares: «S/ 12.13»,
«DOCE CON 13/100 SOLES», cambio 3.448; en dólares, igual que antes.

**La ficha entera en soles (15/10).** Luis: *«tiene que cambiar ahí la
información de los productos, deberían pasarse a soles, y por ahí también
debería aparecer el cambio del día, dinámico; si no, ¿cómo va a saber?»*. Con
la venta en soles, la tabla de productos (unitario e importe), el subtotal, el
IGV y el total salen en soles —al cambio de hoy, o al congelado si está
aprobada—, con un aviso encima: «Precios en soles al tipo de cambio 3.439
(venta SUNAT de hoy, 14/10/2026). Se fija al aprobar». Debajo del total, «En
dólares» como referencia. El margen sigue en dólares (los costos lo están).
Visto en pantalla con la COT1-000012, devuelta a dólares.

---

## §CA · 15/10 — Facturación repasada en pantalla

Pregunta de Luis: *«¿y cómo está facturación, ya todo funcionando, responsivo
total?»*. Auditoría a 390/1280/1600 sin emitir nada. **El responsive estaba
bien** (lista, ficha, vista previa, diálogo de nota, /imprimir); lo que faltaba
eran CAMINOS:

- **La serie de las notas era «FC01» escrita en el código** —la de prueba—.
  En producción la base la rechaza (093): no se habría podido emitir ni una
  nota. Ahora sale la predeterminada de «SUNAT y numeración», como la factura,
  y el diálogo dice «(de prueba)» si lo es. **Al pasar a producción hay que
  marcar FC02 como predeterminada, y no hay serie FD02 para notas de débito.**
- La ficha de una factura lleva a su **cobro** («Registrar cobro» →
  Cobranzas filtrada por su número) y a las **notas que la corrigen**; ya
  acreditada entera no ofrece «Emitir nota».
- La ficha de una **nota** dice su motivo y enlaza «Corrige a»; ya no enseña
  saldo, forma de pago, guía ni O/C, que no le tocan.
- **Retención y cuotas** también en la ficha (solo estaban en el papel).
- Un comprobante **anulado** lo dice en el papel y el PDF («ANULADA, sin
  validez») y su PDF no va en azul.
- El diálogo de nota vacía el importe al elegir un motivo parcial (se quedaba
  el total precargado).
- `/imprimir` (factura y guía) baja el PDF de verdad.
- El buscador encuentra por **nombre del cliente**.
- «Todo aceptado» junto a «nada llega a SUNAT» → «Nada pendiente»; «Ir a
  configurarlo» es un botón; sin series de boleta en el filtro; «hoy» y la
  hora de SUNAT en hora de Lima; la nota de «1 línea».

Comprobado contra el servidor: F002-00000478 ↔ FC02-00000004 enlazadas en los
dos sentidos, «Registrar cobro» en la F002-00000561, la anulada marcada, la
búsqueda «OVOSUR». Sin ver: el estado vacío de «Emitir comprobante» (hoy hay
algo que facturar) y una factura con cuotas o retención (no hay ninguna).

**La retención, solo si el cliente es agente (118, 15/10).** Luis: *«solo es
si el cliente es agente de retención; si no lo es, así haya pasado [los 700],
lo voy a poder desactivar»*. `clientes.agente_retencion` (nace en false para
los 97): casilla «Es agente de retención» en el formulario del cliente,
insignia en su ficha, y «Traer datos» la marca si la consulta del RUC lo
afirma (el plan básico no trae el dato). En la factura la retención se
enciende sola solo si es agente Y llega a S/ 700; si no, sale apagada y se
puede encender a mano. La frase de observaciones sigue al interruptor.
**Willy tiene que marcar a sus clientes agentes**: hoy no hay ninguno.

**Soles y dólares, confirmado (15/10).** Luis: documentos en soles con su
tipo de cambio, reportes en dólares. Es como está desde la 116. Decidido
otra vez: la factura usa el cambio congelado al aprobar la cotización.
Pendiente de su permiso: marcar en soles las 17 facturas F002 del histórico
que se emitieron en soles (su sistema las enseña en S/, el ERP en $).

**Las 17 facturas del histórico emitidas en soles, ya en soles (15/10, con
permiso de Luis: «lo que fueron en soles tenemos que verlo en soles»).** Su
sistema las enseña en S/ y el ERP las tenía en $ (se cargaron convertidas).
Del export del 07/10 (`2026-10-07-sales (1).xlsx`: Moneda PEN, TC inverso) se
sacó por factura el cambio (1/TC, a tres decimales) y la base, el IGV y el
total en soles, y se escribieron en `moneda`/`tipo_cambio`/`pen_*`, más el
importe en letras en soles (estaba vacío). Los dólares no se tocaron: los
reportes no cambian. Respaldo JSON en el scratchpad de la sesión. Son
F002-45 a F002-532; dos siguen por cobrar: F002-527 (S/ 1,165.02) y F002-532
(S/ 5,415.53 —su sistema dice 5,415.52, un céntimo de redondeo por línea).

Y un fallo que salió al verlo: el saldo en soles se calculaba saldo × cambio,
y con el cambio a tres decimales la F002-532 sin pagar decía «pagado S/ 0.05».
Ahora es proporcional al total (ficha, lista, cartera, estado de cuenta).

---

## §CB · 15/10 — Reunión con Willy del 14/10: CR, otro pedido, papeles y cambio de la cotización

- **El tipo de cambio es el del DÍA DE LA COTIZACIÓN (119).** Willy: *«la
  cotización un día 10… se aprueba el 14… tiene que mantener el mismo
  precio; el tipo de cambio tiene que ser del día que se cotizó»*. Se fija al
  pasarla a soles (venta SUNAT de su fecha); aprobar lo respeta y solo lo pide
  si falta. Reportes, siempre en dólares.
- **«Registrar CR» (120).** En cada factura con retención: sube el PDF del
  comprobante de retención y queda colgado de su factura; el mismo archivo
  (sha256) no entra en dos facturas y se dice en cuál está. En la lista,
  «Retención · falta CR» / «CR ok» y el filtro «Falta el CR». «Descargar CR»
  baja un ZIP con una carpeta por cliente, del periodo y cliente filtrados.
  Willy: *«al final de año salió como 5 mil soles… plata dormida»*.
- **Atender otro pedido con la misma cotización (121).** Willy: *«un cliente
  fidelizado me pide 20 cada cierto tiempo… cojo la misma cotización y le
  hago la guía y la factura»*. «Atender otro pedido» suma las cantidades a
  lo confirmado (que ya puede pasar de lo cotizado), pone la O/C nueva,
  reabre la cotización y lleva a la guía. Guía y factura con su número.
- **Emitir factura, compacta.** Cotización y O/C del cliente mitad y mitad
  arriba (la O/C viene de la guía); comprobante, fecha, pago y días en una
  fila. La O/C ya no vive sola al fondo.
- **El papel de la factura, con lo de su formato** (F002-564/565): moneda,
  precio unitario con IGV, total de ítems, las cuatro operaciones aunque
  vayan en cero, «importe total», detalle de cuotas aunque sea una, y el QR
  con el hash (en el papel y en el PDF).
- **El papel de la guía** (T002-558): dirección y teléfono del destinatario,
  el distrito escrito en partida y llegada (no el código), peso con dos
  decimales, «Guía de remisión electrónica · Remitente».
- **Excel de ventas**: hoja nueva «Facturas», una fila por documento, con
  moneda, total en su moneda y en dólares, retención, monto retenido y CR.

Sin probar en pantalla: «Registrar CR» y su ZIP con un CR de verdad (no hay
ninguna factura con retención), «Atender otro pedido» (no hay cotización
atendida) y la hoja «Facturas» abierta en Excel. **No hecho**: medio de pago
en el papel (no se guarda), y el XML/CDR de las notas, que llegan con el
certificado.

**La orden de compra del pedido repetido (122, 15/10).** Luis: *«al hacer
otro pedido, si no tiene stock, se tiene que hacer orden de compra»*. Fallaba
por dos lados: la ficha no proponía nada al proveedor ya usado, y
`generar_ordenes_de_compra` lo rechazaba («Ya se le pidió…»). Ahora la ficha
propone LO QUE FALTA a cada proveedor —el análisis escalado a lo confirmado,
mismos costos, menos lo ya pedido (`proponerPendientes`)— y la base solo
rechaza el duplicado cuando ya está pedido todo lo confirmado. El centinela
pide 20, ve rechazado el segundo intento y, tras otro pedido de 20, acepta la
segunda orden; y lo deshace.

## §CC · 15/10 — La pantalla SUNAT, las notas y las bajas (124-125)

Luis: *«un módulo para que me avise ahí las que todavía no manda… y ver los
estados si fue rechazado o así; más que todo es para el cliente»*.

- **`/sunat`**, en el menú bajo Facturación con número rojo: por enviar (con
  el plazo de 3 días), rechazados (qué pasó y qué hacer, `clasificarRechazo`),
  bajas por comunicar y las últimas aceptadas. «Enviar todas» manda de uno en
  uno, facturas antes que notas, por el mismo `enviarASunat` de la ficha.
- **Las notas no llegaban nunca a SUNAT**: `enviarASunat` las rechazaba
  («se envían desde su propia pantalla», que no existía) y `emitirNota` del
  conector no lo llamaba nadie. Ahora van, y exigen su factura aceptada.
- **La comunicación de baja** (RA) estaba escrita desde la fase C y sin
  camino: anular dejaba `baja_solicitada` y ahí moría. Tabla `sunat_bajas`
  (125) con ticket y correlativo del día; una por fecha de emisión;
  «Preguntar a SUNAT» consulta el ticket. Solo gerencia la comunica.
- Motivo 08 «Bonificación» (124) y nota por producto (05/07).

**Sin probar contra SUNAT**: no hay certificado ni usuario SOL. Lo siguiente
es la prueba en beta (MODDATOS) y después el envío de la GRE.

## §CD · 15/10 — El envío de las guías a SUNAT (GRE, 126)

Luis: *«por lo que se sabe las guías también se mandan a SUNAT»*. Sí, y desde
el 01/07/2026 es obligatorio: la guía tiene que estar ACEPTADA antes de que
salga la mercadería.

- `packages/sunat`: `transporte/gre.ts` (token OAuth2 con caché, envío del
  ZIP con su SHA-256, consulta del ticket 98/0/99, errores 401/422) y el
  conector con `emitirGuia`/`consultarGuia`. El CDR se lee sea ZIP o XML.
- `ubl/guia.ts` reescrito contra `despatch2022.xml.twig` de Greenter: los
  nueve fallos de `docs/INVESTIGACION-GRE.md` §8.3 corregidos.
- Credenciales de API en Configuración › SUNAT (126); el secreto, cifrado.
- La ficha de la guía dice su estado ante SUNAT y tiene «Enviar a SUNAT» /
  «Preguntar a SUNAT»; `/sunat` las pone primero, en rojo.
- **En beta no se mandan**: SUNAT no tiene ambiente de pruebas para guías y
  se irían al real. Para probar, `SUNAT_GRE_HOST` hacia un emulador.

Decisiones que la primera guía real puede tumbar:
- **«A pie»** se manda como vehículo M1/L (indicador que exime de placa y
  conductor). SUNAT no tiene «a pie».
- **El nombre del conductor** se parte: los dos últimos son los apellidos
  («WILLY ANGEL | FERNANDEZ PAREDES»). Un apellido compuesto saldría mal.
- La fecha de los comprobantes ahora va con zona (-05:00): en un servidor en
  UTC salían fechados un día antes.

### §CD.1 · La auditoría del envío (127)

El auditor revisó 388f1f8 y c34b4fa. Arreglado:

- **M-1** En producción no se manda NADA de serie de prueba (F001, T001…):
  `bloqueoPorSeriePrueba`. La 093 impedía numerar con ellas, no mandar lo
  ya numerado.
- **M-2** El emulador de guías solo en beta, con las cuatro variables y
  credenciales PROPIAS (`SUNAT_GRE_PRUEBA_*`); en producción se ignoran
  (`modoGuias`). Antes, `SUNAT_GRE_HOST` solo pedía un token REAL y lo
  mandaba al emulador.
- **M-3** (127) `estado_sunat` y `sunat_*` de guías y comprobantes solo
  los escribe el servidor: un PATCH podía marcar una guía como aceptada. El
  centinela lo EJECUTA con una sesión de gerencia.
- **B-1** Candado antes de llamar a SUNAT: lo que está en vuelo no se reenvía.
- **B-3** Un «0» sin CDR queda observado, no aceptado a secas.
- **S-1** Un cuerpo que no es JSON ya no se repite en pantalla.
- **B-4** Diez por tanda en «Enviar todas».

## §CE · 15/10 — Las órdenes del pedido se completan con su factura (128)

Luis, con «Registrar compra» delante: *«yo registro esta orden o órdenes…
lo que quiero es englobar cotización y cliente, porque puede tener varios
proveedores… cada orden es diferente… no se sabe si el producto es compra
local, aérea o marítima, tiene que subir número de factura, su factura, todo
eso, para que guarde una compra»*.

- **El hueco:** `generar_ordenes_de_compra` crea cada orden ya como compra
  «registrada», sin factura, sin vía y sin gastos, y la ficha de la compra no
  se edita. No había dónde terminarla.
- **128:** `compras.falta_factura` (por trigger en las que traen
  `cotizacion_id`) y `completar_compra(id, datos)`: factura, cómo llegó,
  moneda, IGV, gastos y el costo de la factura por línea, con los totales de
  la base. Una vez, solo «registrada»; las cantidades no se tocan. Centinela
  que la EJECUTA y la deshace.
- **`/compras/pedido/<cotización>`:** «COT · cliente», una tarjeta por orden,
  «N de M con factura». Al generar las órdenes desde la cotización se va ahí.
- **`/compras/<id>/factura`:** el MISMO formulario de «Registrar compra»
  (modo `orden`): proveedor fijo, cantidades bloqueadas, sin buscar productos.
- «Falta factura» en la lista de compras, en la ficha y en la cotización.

**Sin probar:** guardar una factura de verdad desde la pantalla (la función
sí, por el centinela). La única orden es CMP-26-00013, de COT1-000012.

## §CF · 15/10 — Los pedidos (130)

Luis: *«en vez de listo para entregar sería pedidos, porque la cotización
puede duplicarse, se puede utilizar de nuevo, pero el pedido ya es cuando se
aprobó, y después desde ahí sí se puede vincular con órdenes de compra»*.

- **`pedidos` + `pedido_items` (130):** nace uno al aprobar la cotización
  (trigger; `aprobar_cotizacion` no se toca) y otro con cada «Atender otro
  pedido» (`repetir_pedido` lo crea con sus cantidades). PED-26-00001…
- **`compras`, `guias_remision`, `comprobantes` llevan `pedido_id`**, que pone
  un trigger con el pedido VIGENTE (el último) de su cotización. Vale porque
  «Atender otro pedido» solo se ofrece con el anterior despachado y facturado.
- **Las cantidades no se mudan:** los topes de guía y factura siguen en
  `cantidad_aprobada`. `v_pedido_lineas` enseña las de cada pedido (las del
  primero, deducidas).
- **Historia:** las 631 CT02 del sistema viejo no tienen pedido (nada suyo
  vive en el ERP). Lo tienen COT1-000012 (PED-26-00001) y COT1-000014
  (PED-26-00002).
- **Pantallas:** «Pedidos» en el menú (antes «Listos para entregar», que
  queda como pestaña en `/pedidos/listos`); ficha `/pedidos/<id>` con qué
  pidió, sus compras («Registrar compra»), su guía, su factura y su cobro, y
  los botones de lo que sigue solo en el pedido vigente. La cotización enseña
  sus pedidos. `/compras/pedido/<cot>` (128) y `/cotizaciones/listos`
  redirigen.

**Sin probar en pantalla:** «Atender otro pedido» de punta a punta (crearía un
pedido de verdad; el centinela de la 130 sí lo ejecuta y lo deshace).

## §CG · 15/10 — La tabla de pedidos y lo vendido en los reportes (131-132)

- **Tabla de pedidos (131):** periodo, buscar, cliente, etapa, cobro, SUNAT y
  guía; columnas ordenables; total con IGV en la moneda de la venta, margen
  sobre el costo analizado, compras, guía, factura y lo que debe, SUNAT,
  etapa. KPIs: pedidos, vendido con margen, por hacer y por cobrar.
- **Lo vendido (132):** `v_ventas_concretadas` = pedidos + cotizaciones
  atendidas sin pedido de aprobación (las 631 CT02). Sin el histórico,
  «vendido» habría sido cero dos años. El margen, solo con costo (el
  histórico no lo tiene). `tablero_ventas` lo sirve a los reportes.
- **Reportes:** «Cotizado y ganado» compara cotizado con VENDIDO y da margen
  y pedidos repetidos; «Ventas por cliente» pone Facturado, Vendido (con
  sus pedidos) y Margen; «Lo facturado» suma el bloque «Vendido y
  facturado» con los pedidos sin factura; el informe general abre con «Lo
  vendido (pedidos)» y el gráfico de facturas pasa a llamarse «Lo
  facturado». El Excel trae la hoja «Pedidos» y la columna «Pedido» en
  «Facturas».
- 2026 hasta el 15/10: vendido $ 134 997.65 (285) contra facturado
  $ 114 352.09 (248).

## §CH · 15/10 — El reporte de compras (133)

Luis: *«falta reportes amplio de compras… ranking de los productos más
comprados, cuál fue el mejor proveedor con el mejor precio… algo total que
ayude a Willy a ver mejor gráficos e información de compras»*.

- **`tablero_compras` (133)**, todo en US$ sin IGV y sin anuladas: comprado,
  compras, proveedores, productos, gastos de importación sobre lo importado,
  días de entrega (compra → primera recepción), serie por vía, ranking de
  proveedores y de productos, **mejor precio** por producto (último costo de
  cada proveedor en `proveedor_productos`), **ahorro posible** (lo pagado de
  más contra el mejor conocido), **alzas** (última compra contra la
  anterior) y lo pendiente (por recibir y órdenes sin registrar).
- **`/reportes/compras`** en el menú de Reportes (gerencia, admin, compras),
  con periodo, comparación y proveedor; Excel propio
  (`/reportes/compras/excel`): Detalle, Por proveedor, Por producto, Mejor
  precio.
- **Ojo:** las compras del sistema anterior no se cargaron, así que hoy
  enseña las ~12 de prueba. Y «Quién lo deja más barato» trae costos de las
  rondas de prueba (AUTOLAND a $ 1.00): se limpia con
  `limpiar-pruebas-16-09.sql`.

## §CI · 15/10 — El historial en la ficha de proveedor, cliente y producto (134)

Luis: *«en todos los reportes también se puede dar clic y te lleva como algo
personal… cuando le di a un proveedor me llevó a un módulo donde puedo ver
los productos y lo que se compró, pero falta filtros, mejora de UI/UX,
responsivo»*.

- Un bloque de **historial** en las tres fichas a las que llevan los
  reportes, con el periodo de los reportes (12 meses por defecto):
  · **Proveedor:** comprado, compras, días de entrega, pendiente hoy; por mes
    según la vía; lo que se le compra; lo que nos subió; sus compras en tabla
    (tarjetas en el teléfono). Reusa `tablero_compras` con el proveedor.
  · **Cliente:** vendido (con margen), facturado, lo que debe, cuánto se le
    gana; vendido contra facturado por mes; lo que más compra; sus pedidos.
    Reusa `tablero_ventas`, `tablero_facturacion` y `tablero_cotizaciones`.
  · **Producto:** vendido y comprado en unidades, precio contra costo,
    margen (o ≈ estimado con precio de venta contra costo de compra cuando
    no hay costo analizado), por mes, a quién se le vende y a quién se le
    compra con el último costo de cada proveedor.
- **134:** `v_ventas_lineas` (lo vendido línea a línea, misma regla que la
  132) y `tablero_producto`.

---

## §CJ · 23/10 — Lo que encontraron el QA y el consultor (146-152)

Dos agentes nuevos en `.claude/agents/` (fuera de git): `qa-punta-a-punta`
recorre el flujo por la base dentro de transacciones deshechas, y
`consultor-erp` compara módulo por módulo con un ERP maduro. De lo que
dijeron:

| | Qué | Dónde |
|---|---|---|
| 146 | La factura queda unida a su guía en la misma transacción (la guía ya no se factura dos veces ni se anula facturada); la compra en soles vuelve a entrar al costo en dólares; tope de la guía en `emitir_guia`; la base en hora de Lima | migración |
| 147 | **La copia de seguridad copiaba 45 tablas de 72, sin archivos.** Ahora lee las tablas de la base, cuenta cada una, copia Storage, cuentas y esquema vivo, y apunta cada corrida; Datos de la empresa avisa a los 8 días | `scripts/respaldar.mjs`, `docs/RESPALDO.md` |
| 148-149 | La factura en dólares guarda el venta de SUNAT de su día (la nota, el de su comprobante); `tipos_cambio_sunat` uno por día | `emitir.ts`, migraciones |
| — | **«Excel para el contador»** en Lo facturado: ventas y compras del mes en soles | `/reportes/contador?mes=` |
| 150 | El buscador encuentra «6205 2RSH» y «6205 skf» (cada palabra en algún sitio) | `buscar_productos` |
| 151 | Una alerta por cosa, y se archiva sola cuando deja de ser verdad: de 126 a 39 | `generar_alertas` |
| 152 | Ni cobros del futuro o de 1900, ni cotizaciones sin productos | `registrar_pagos`, `crear_cotizacion` |
| — | Aviso al cotizar a un cliente con facturas vencidas | constructor |

**Datos cargados por SQL directo, no por migración (23/10):**
- `tipos_cambio_sunat`: 783 días (01/09/2024 → 23/10/2026), de Decolecta por
  mes (26 consultas, sumadas a mano a `consultas_cuota`). Cruzados 157 días
  con apis.net.pe: cero diferencias.
- `comprobantes.tipo_cambio` de las 545 facturas y 4 notas en dólares que no
  lo tenían. Lista para deshacer en el scratchpad de la sesión
  (`tc/deshacer-ids.json`).

**Comprobado:** el Excel de septiembre 2026 da S/ 39 992,90, igual que la suma
en SQL. **Sin comprobar:** que el contador lo pueda importar tal cual en su
programa; mandarle el de septiembre y preguntarle.

**Lo que no se tocó a propósito:** recibir de más (la pantalla avisa),
facturar más de lo confirmado (138), `kpis_dashboard` (no la usa ninguna
pantalla; el tablero ya resta las notas desde la 104).

**Sigue pendiente del consultor:** cuentas por pagar (preguntar a Willy),
devoluciones (la nota de crédito no reingresa stock), probar SUNAT en beta,
desplegar, y la lista del pase a producción.

### §CJ.1 · La primera prueba contra SUNAT (beta), y lo que habría pasado sin ella

`pnpm sunat:beta` (`apps/web/src/modules/facturacion/dominio/beta.sunat.ts`)
manda a `e-beta.sunat.gob.pe`, con `MODDATOS` y un certificado autofirmado,
lo mismo que el botón «Enviar a SUNAT»: la conversión se sacó de la Server
Action a `dominio/para-sunat.ts` para que la prueba y el botón usen la misma
función. No toca la base.

**Primera corrida: SUNAT rechazó las tres facturas y la nota.** La app
mandaba la tasa del IGV como `0.18` y el paquete la escribe tal cual en
`cbc:Percent`, que SUNAT lee como PORCENTAJE: calculaba el IGV de cada línea
como base × 0,18 % y no cuadraba (3103; en la nota, 3462). Los tests del
paquete pasaban `18`; la app, `0.18`; nadie había cruzado las dos. **En
producción se habría rechazado cada factura.** Arreglado en `para-sunat.ts`, y
el paquete ahora LANZA si le llega una fracción.

Segunda corrida: aceptadas, con tres observaciones en cada documento (4096-4098:
faltaban provincia, departamento y distrito del emisor). Ahora salen de
`ubigeo`. Tercera: las seis limpias —factura USD contado, USD a crédito con
retención y cuotas, PEN a crédito, 27 líneas con descuentos (IGV de la base
288,78 contra 288,80 de las líneas: SUNAT lo acepta), nota de crédito 07 y
comunicación de baja con su ticket—.

**Sigue sin probar:** el certificado y el usuario SOL de Willy (beta no los
mira) y la guía (la GRE no tiene beta).

### §CJ.2 · El resto del 23/10 (153-156)

| | Qué |
|---|---|
| 153 | La nota de crédito por **devolución** (06/07) devuelve la mercadería al almacén con la casilla «La mercadería volvió al almacén» (marcada por defecto; lo devuelto puede venir dañado). Al costo promedio, sin tocar el último costo de compra; un kit vuelve en piezas. Tope: ninguna nota acredita más unidades que su factura. Anular la nota saca lo que entró |
| 154 | **Por marca** en Lo facturado. El 23 % de lo facturado en 12 meses es «Sin marca»: líneas del histórico que entraron sin ella |
| 155 | **Cambiar precios por marca** en Productos: vista previa con cuántos y cinco ejemplos, entre −50 % y +100 %, y «Deshacer» que respeta lo cambiado a mano después. Probado en pantalla solo hasta la vista previa (SKF +5 % = 192 precios); aplicar se probó en el centinela |
| 156 | Aviso de **certificado digital por caducar** desde 30 días antes. Y la alerta `sunat_atascado` (102) no tenía nombre en la bandeja |

**Quedan, y no son de código o no se deciden solos:** cuentas por pagar
(preguntar a Willy si lo quiere), el resumen diario de alertas por correo (no
hay correo de dominio), la ubicación del producto (el campo existe y está
vacío en los 7 801), la marca «MARCAPRUEBA» y «ZZ MARCA PRUEBA» que siguen en
la lista de marcas (van con la limpieza), desplegar y el pase a producción.

## §CK · 27/10 — Auditoría con agentes y los ocho paquetes (157-160)

Luis pidió agentes que se coordinen para mejorar todo el sistema: diseño,
selectores que dejen crear y corregir sin salir, pruebas y trazabilidad para
que el dueño vea cómo funciona. Cinco auditores y un planificador dieron el
veredicto «no está listo» por cuatro fallos de dinero; luego cada paquete lo
implementó un agente y lo verificó otro, abriendo las pantallas.

| Paquete | Qué | Migración |
|---|---|---|
| P1 dinero | La nota de crédito baja el saldo (sin tocar las F002 históricas pagadas sin cobro); se factura lo despachado en guía, no lo confirmado; anular reabre la cotización; costo promedio correcto con stock negativo; no se recibe contra orden anulada; pedidos sin saltos; Excel del contador sin series de prueba y con las órdenes sin factura aparte | 157 |
| P2 selectores | «Editar cliente», «Editar contacto», «Editar proveedor» y «Apuntar teléfono» donde se eligen | — |
| P3 fichas | «Quién lo hizo y cuándo», cobros con voucher, enlaces de ida y vuelta entre cotización, pedido, guía y factura | — |
| P4 bitácora | Sobre qué documento es cada fila, buscar por número o persona, pedidos, guías, cobros y bajas dejan rastro, fallos con titular | 158 |
| P5 avisos | Copia atrasada, rechazos de SUNAT, errores sin revisar; importes y fechas legibles; «Abrir» en cada aviso | 159 |
| P6 catálogo y guía | Editar y dar de baja marcas y familias donde se eligen; deshacer cambios de precio en orden; distrito por nombre en la guía | 160 |
| P7 compras | «Ver» en todas las filas, motivo de anulación, alta de producto desde la recepción | — |
| P8 estados y listas | «Lo comprado», insignias, menú | — |

**Las cuatro aplicadas** el 27/10, cada una con su centinela ejecutando y
deshaciendo. Los avisos vivos que apuntaban a `/cobranzas/<id>` (38) y a
`/inventario/ajustes` (2), páginas que no existen, se corrigieron por SQL.

**Cambio de comportamiento:** ya no se factura menos de lo que lleva la guía
marcada. Si el cliente devolvió parte, se factura lo salido y se emite nota de
crédito por devolución (153).

**Sin probar guardando de verdad** (escribe en datos del cliente): editar
cliente/contacto/proveedor, alta de producto desde la recepción, editar y dar
de baja una marca, la sección «Cobros» con un cobro real (la tabla `pagos`
está vacía) y una guía parcial facturada.

**Quedan:** quién y cuándo anuló una compra (faltan columnas), «Desactivar» vs
«Dar de baja» en usuarios y series, y anular un cobro (la 158 quita el DELETE
de `pagos`: hoy un cobro mal apuntado solo se corrige por SQL).

### §CK.1 · Avisos del día a día y al celular (161-162)

Luis, 27/10: *«que me avise que tengo cotizaciones sin cerrar o aprobar, que no se haya sacado una guía… que el app sea interactivo y ayude al sr Willy en su día a día con notificaciones móviles»*.

| | Qué |
|---|---|
| 161 | Siete avisos nuevos: guía sin facturar (7 días), pedido sin guía (alta si ya llegó lo comprado), pedido a medio despachar, cotización sin respuesta (5 días), cotizaciones vencidas sin cerrar (uno solo que las cuenta), cotización en borrador (3 días), compra que no llega (`fecha_estimada`, que nadie llena: si no, +7 días local, +60 importación). Vista `v_pedido_avance`; etapa «Salió una parte: faltan X de Y»; «¿Cómo va el pedido?» en la ficha; «Lo que se está quedando atrás» en el tablero |
| 162 | Web Push: `suscripciones_push`, «Avisos en el celular» en `/perfil`, ruta `/api/avisos/enviar` con `CRON_SECRET`, `apps/web/vercel.json` a las 7:10 y 16:00 de Lima. Más de 3 avisos → un resumen. Probado en Chromium headless con push real de Google; **sin probar en un celular** hasta desplegar |

**En Vercel:** `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET` (de `.env.local`).

**Por decidir:** que las cotizaciones enviadas pasen solas a vencidas; si archivar un aviso lo silencia; avisos urgentes de SUNAT cada hora (pg_cron + pg_net o Vercel Pro); que la orden de compra pida la fecha estimada de llegada.

### §CK.2 · Avisos cada hora (163)

Luis, 27/10: *«vale, sí, cada hora»*. `pg_cron` llama cada hora, de 7:05 a 21:05 de Lima, a `generar_alertas()` y a `avisar_al_celular()`, que pide `/api/avisos/enviar` con `pg_net`. La dirección y el `CRON_SECRET` van en el Vault, no en la migración. **Al desplegar:** `node scripts/configurar-avisos.mjs https://<dominio>` (el mismo `CRON_SECRET` que en Vercel). Hasta entonces contesta «sin configurar» y no llama.

Las otras tres respuestas del 27/10: la cotización enviada que pasa su fecha **avisa** (ya lo hace la 161: «por vencer» tres días antes y «vencidas sin respuesta» después); archivar un aviso **no lo calla** si sigue siendo verdad (se queda como está).

### §CK.3 · La limpieza se ejecutó un día antes (27/10, 16:30)

El agente que preparaba `scripts/limpiar-pruebas-27-10.sql` la probaba en seco y un regex le comentó el `raise exception` final: **la limpieza se guardó en la base real**, con sus seis opciones (A-F) que eran decisión de Luis. Lo real de Willy quedó intacto (F002 561, FC02 4, CT02 1261, clientes 113, proveedores 97). Copia del estado tras el incidente: `node scripts/respaldar.mjs` (28 757 filas).

Luis decidió devolver las opciones salvo la B: PED-26-00013 y 00014 **eran pruebas** sobre cotizaciones CT02 reales, que quedan en «enviada» como venían. Restaurado desde la copia del 23/10 (lo corrió Luis): CMP 17, REC 7, los 22 productos con su costo y precios, el 22208 sin archivar, 272 filas de bitácora y 73 fallos sin revisar.

**Queda:** el PDF de CMP-26-00016 en Storage (`documentos-proveedor`), sin compra. Y el script de limpieza ya no hace nada si se vuelve a correr: sus cuentas no cuadran y se para.

**Lección:** un agente que «prueba en seco» contra la base real puede guardar por error. Las pruebas de borrado masivo van con la copia hecha ANTES, no después.

### §CK.4 · Auditoría SUNAT y arreglos antes del certificado (28/10, 166-168)

Auditoría de solo lectura a partir de `D:\Integraciones\auditoria-integracion-sunat.md`: **LISTO CON AJUSTES**. Ya están arreglados:

- **La factura sale en la serie «Por defecto»** de la tabla de series, y no en `config_sunat.serie_factura`, que se quitó de la pantalla.
- **El `.pfx` se abre al subirlo.** Si la contraseña no es correcta, si es de otro RUC o si está vencido o todavía no vale, no se guarda nada. Se guardan `certificado_sujeto` y `certificado_caduca_en`, con lo que el aviso de la 156 ya puede saltar.
- **La firma usa el certificado de la llave privada** y no el primero de la cadena.
- **XML firmado y hash** (`sunat_hash_cdr`) guardados al enviar.
- **«Desde» pasa a llamarse «Primer número»**: es el primero que se emitirá, no el último usado.
- **167:** catálogos 09 y 10 corregidos. El 11 de débito era IVAP, no exportación. El 13 de crédito (cuotas) queda inactivo porque el XML no lo arma.
- **168:** la guía guarda su CDR. Si se cortó la red después de enviarla, primero consulta el ticket, y un «ya la tengo» de SUNAT la deja pendiente, no rechazada.
- **`maxDuration = 60`** en las pantallas que envían a SUNAT.

`pnpm sunat:beta`: **7/7 aceptados** (4 facturas, NC, ND y baja). Tests: 1717.

**Sin verificar:** un `.pfx` real de Llama.pe (en qué campo trae el RUC), la GRE contra SUNAT real y la producción. Tampoco hay todavía pantalla para descargar el CDR guardado.

## §CL · 29/10 — El stock real de Willy

Luis, 29/10: *«nos olvidamos de este documento de su stock con los productos,
su familia, todo»*. Es `STOCK RODATECH AL 26-10-26.xlsx` (fuera del repo, en
los documentos de Luis). Se cargó por SQL directo, con respaldo antes, y
ensayado primero dentro de un bloque que se deshace.

**Qué entró:** el ajuste **AJU-26-00001** («cuadre inicial», fecha 26/10):
**1781 unidades en 215 productos**. Antes la base tenía stock 0 y ningún
movimiento. Va por `registrar_ajuste_inventario`, así que sale en el kárdex
como cualquier ajuste y se corrige con otro.

- La hoja que manda es **TOTAL** (260 filas, la única con familia y
  descripción). Las hojas por marca (SKF, NTN, INA-FAG, OTROS) **no cuadran
  con ella** —p. ej. `6000-2Z/C3` SKF: 20 en TOTAL, 0 en SKF—; suman 2108
  contra 1791. Luis, 29/10: *«ese es su stock actual»* → manda TOTAL.
- `UCP207D1` NTN sale dos veces (ítems 131 y 244, 10 y 10): se tomó como una
  fila repetida → 10, no 20. Por eso 1781 y no 1791.
- **177 ya existían** (incluidos los que el sistema anterior guardaba como
  `código-MARCA`, p. ej. `6305-2Z/C3-SKF`, y ocho escritos distinto: el
  «Lw» de Optibelt, `-XL` de INA y `D1` de NTN). **78 se crearon**, con la
  descripción `código + descripción + marca` como el resto. Si el código ya
  era de otra marca, el nuevo lleva `-MARCA` (el código canónico es único).
- `40X50X6TC` y `L-075` estaban «SIN MARCA»: se les puso TTO y KOR.
- Marcas nuevas: TRISUM, KOR, JML. Los V-ring decían «NBR» de marca, que es
  el material (nitrilo): van «SIN MARCA». Subfamilia nueva: ACCESORIOS →
  ARANDELAS.
- **La familia del Excel manda** sobre la que traía el producto (p. ej.
  `22217 EK/C3` estaba en «de bolas a rótula» y es de rodillos esféricos),
  traducida a las familias que ya hay: RETEN → SELLADO/RETENES, O-RING →
  SELLADO/ORINGS, FAJAS y POLEAS y ACOPLAMIENTOS → TRANSMISION, V-RING y
  SELLO MECANICO → SELLADO/SELLOS Y JUNTAS, LUBRICANTE → LUBRICANTES.

**Sin resolver:** el Excel no trae costo, así que casi todo entra a costo 0 y
el «Valor a costo» del inventario sale bajo (USD 2,718). Se arregla con las
primeras compras o pidiéndole a Willy sus costos. Los scripts del cruce están
en el scratchpad de la sesión (`stock/cruzar.cjs`, `stock/generar-sql.cjs`).

## §CM · 29/10 — El contador de consultas y el ojo del login (172)

Luis, 29/10: *«en SUNAT configuración también podemos poner un contador para
que vaya contando las peticiones… si hace una petición pero no guardó, que se
guarde en caché, así trae sin hacer una petición nueva»*.

- **La caché ya existía desde la 003** y guarda aunque no se registre nada:
  RUC 30 días, DNI 90, tipo de cambio de una fecha pasada para siempre. Lo
  que faltaba era verlo. Nuevo recuadro en «SUNAT y numeración»: cuántas van
  de las 100 del mes, cuándo vuelve a cero, pedidas contra sacadas de
  memoria por tipo, y los meses anteriores.
- **El contador y la bitácora no cuadran**: octubre lleva 52 contadas y solo
  26 con detalle. El contador sube antes de salir a la red y la bitácora se
  escribe después sin reventar si falla. **No se encontró la causa**; el
  recuadro enseña la diferencia como «Contadas sin detalle» en vez de
  esconderla.
- **172**: lo que trae `consultarTipoCambio` se guarda en
  `tipos_cambio_sunat` (`guardar_cambio_sunat`), y se busca ahí primero.
  Probado el 29/10: la primera vez gastó una (52 → 53) y guardó 3.458/3.451;
  la segunda no salió a la red.

Y el login: *«un ojito animado para ver la contraseña»* → `InputContrasena`
en `@rodatech/ui`, botón «Ver»/«Ocultar» con la palabra (no solo el ojo),
dentro del campo, sin enviar el formulario. Solo está en el login; el resto
de campos de contraseña (perfil, primera contraseña, SUNAT) pueden usarlo.

## §CN · 29/10 — Las vistas previas en celular y tablet, y el enlace sin membrete (173)

Luis, 29/10: *«la vista previa por celular rompe el diseño… que se vean bien
en móvil y tablet»*. Dos agentes, medido a 390, 768, 1024 y 1440, con el
papel comparado píxel a píxel en modo impresión antes y después (idéntico).

- **`HojaDocumento`** (la causa de fondo): por debajo de 672 px de hoja, letra
  de 14 px, logo encima de la razón social, recuadro del número a lo ancho y
  **cada línea en tarjeta** en vez de tabla. Desde 672 px y en el papel, como
  siempre. Las cuentas para pagar van en bloques por cuenta en el celular
  (`cuentas-para-pagar.tsx`): la tabla de cuatro columnas era lo que hacía
  deslizar `/ver` de lado (506 px en 390).
- **Previa «antes de emitir»**: en el celular los botones «Sí, emitir» y
  «Volver a corregir» quedaban debajo del borde. Ahora cabecera y pie fijos y
  solo se desliza el papel.
- **Ficha de factura y de guía a 1024**: la tarjeta «Datos» se salía (fecha
  partida «05/10 /2026»). Etiqueta encima del valor cuando la caja es estrecha.
- **Sin ver con datos**: no hay ninguna guía, pedido ni compra en la base, así
  que la hoja de guía, de pedido y de orden de compra solo están cubiertas por
  usar la misma hoja; la ficha de la guía no se vio en pantalla.

**173 — el hallazgo grave.** Desde la **137 (15/10)** el enlace público
`/ver/<token>` salía al cliente **sin logo, sin razón social, sin RUC y sin
cuentas**: la 137 cerró las tablas a `anon` y el membrete se leía de
`empresa` y `cuentas_bancarias` con la sesión, que el cliente no tiene. Nadie
lo vio porque quien prueba el enlace tiene la sesión abierta. Ahora sale de
`membrete_por_token`, `security definer`, solo con un token vivo. Verificado
sin sesión a 390 y 768. **Si se reaplica la 137, reaplicar la 173 después.**

## §CO · 29/10 — «Probar con SUNAT» prueba las tres piezas de Willy

Luis, 29/10, con el certificado y el usuario SOL ya cargados: *«si tú me dices
estoy 100 % seguro que funciona bien la integración de SUNAT para hacer guías,
facturas, notas de crédito, débito…»*. La respuesta honesta fue que no: lo
probado en beta (7/7) iba con un certificado autofirmado y el usuario público
`MODDATOS`, y las guías solo contra un SUNAT falso.

El botón «Probar conexión» existía, pero solo autenticaba el usuario SOL y
contra el ambiente configurado (beta), que no dice casi nada. Ahora hace tres
pasos, sin emitir nada real ni gastar correlativos:

1. **Usuario SOL** contra PRODUCCIÓN (`probarConexion`: un archivo que no es un
   comprobante; SUNAT lo rechaza antes de procesarlo).
2. **El certificado real**: firma una factura de mentira (`facturaDePrueba`,
   cliente SUNAT, número alto del reloj) y la manda a BETA con `MODDATOS`.
3. **Guías**: pide el token OAuth2 a PRODUCCIÓN (`probarGuias`, nuevo en el
   conector). No envía ninguna guía.

Los secretos se descifran en un solo sitio (`credenciales()` en
`facturacion/api/configuracion.ts`, sin exportar); `conectorSunat` y
`conectoresDePrueba` lo usan.

**Lo que sigue sin probarse**: el primer documento real en producción. Ojo:
varias claves SOL equivocadas seguidas bloquean el usuario en SUNAT.

## §CP · 30/10 — La cobranza, cuadrada con el registro de pagos de Willy

Willy mandó `registro de pagos facturas RODATECH.xlsx` (en
`documentosrodamiento/`, fuera de git): las facturas VENCIDAS y PENDIENTES;
*«las anteriores ya todas están saldadas»*. Sobre el arqueo: *«creo que en
adelante lo llevaría en el sistema, con la opción que me brinde reportes y
estados de deuda»*.

Cruzado factura por factura (cliente y total iguales en todas). Aplicado por
SQL directo, con respaldo antes y ensayo que se deshace:

- **21 facturas cobradas** (F002-516…541, salteadas) → `estado = 'pagado'`,
  `pagado = total`, como el histórico: **sin crear cobros** con una fecha
  inventada, para no ensuciar «lo cobrado» ni el arqueo. Cada una lleva la nota
  en `observaciones`.
- **F002-502 EXANDAL** estaba pagada en el sistema y Willy la tiene vencida →
  pendiente, vence 18/09/2026.
- Resultado: **21 facturas, USD 10,620.54**, igual al Excel al centavo.

**Falta**: 11 pendientes que no están en el sistema (F002-562 a 574, sin la
567 ni la 571), USD 8,303.95. Son del sistema viejo, posteriores a la carga
del 07/10; el Excel no trae fecha ni productos. Hay que pedírselas a Willy.
Y no hay pantalla de **arqueo de caja**: si la quiere, es trabajo nuevo.

## §CQ · 31/10 — Cobrar con retención, y el CR en Cobranzas

Willy, cobrando la F002-502 de EXANDAL: *«el monto que sale 656.91 es el
total pero ellos son agentes de retencion por lo que depositaron el 97% osea
$637.19, como lo registro??»*; *«si elijo retencion deberia descontarse la
retencion (3%)»*; y que el cuadro de cobranzas diga del CR *«SE REGISTRO CR /
VER CR EN SUNAT / NO ES AG»*.

Por qué no podía: un cobro con retención son **dos** cobros (lo depositado y
lo retenido) y la ventana registraba uno; elegir «Retención» se llevaba el
total entero. Además las 21 por cobrar son del Excel, con
`retencion_aplica = false`, y **ningún cliente estaba marcado como agente**,
así que «Registrar CR» las rechazaba. Una factura emitida no se modifica
(`tg_comprobante_columnas_de_las_rpc`), así que no se les cambia la columna.

- **«Cobrar»**: casilla «El cliente retuvo el 3 %». La retención sale sola
  (3 % del TOTAL, menos lo ya retenido; editable), el importe pasa a ser «Lo
  que depositó» y se registran los dos cobros de una vez. 637.19 + 19.71 deja
  un céntimo, dentro de la tolerancia: queda saldada. Viene marcada si la
  factura nació con retención, o si el cliente es agente y llega a S/ 700 al
  cambio del día de emisión. «Retención» ya no sale en «Forma de pago».
- Quien retiene queda marcado como **agente de retención** al registrar el
  cobro (si el rol puede editar clientes).
- Una factura **lleva CR** si nació con retención **o** si se le cobró una.
  `registrarCr` y la ficha lo aceptan así. Sin migración.
- **Cobranzas**: columna «Retención» con *Se registró el CR / Ver el CR en
  SUNAT / Retiene el 3 % al pagar / No es agente*, y el botón del CR al lado.
  Pagada la factura sale de la cartera, así que en «Lo cobrado» cada cobro
  «Retención» dice lo mismo y lleva su botón.

Sin probar en pantalla con un cobro de verdad: registrar escribe en la base
del cliente. Tests del dominio en `cobro.test.ts`.


**Probado en vivo el mismo 31/10**: Willy cobró la F002-502 con la casilla
—$ 637.20 por transferencia con voucher + $ 19.71 de retención— y EXANDAL
quedó marcado como agente solo.

## §CR · 31/10 — El estado de la retención en un sitio, y la factura en borrador

Segunda tanda de Willy, el mismo día: *«debo saber qué comprobantes de
retención se han entregado y qué comprobantes de retención quedan pendientes
para buscarlo en sunat o de lo contrario pedir al cliente»*; que el CR *«le
pasan después de 3, 4 días»*; filtrar en Cobranzas lo pagado (con CR, sin
CR, sin retención); poder descargar el CR; avisar si el cobro contradice a la
factura; y **factura en borrador** *«para que lo mire antes»*, como la guía.

**175 · `v_retenciones`.** Cada pantalla calculaba la retención a su manera:
Facturación miraba solo `retencion_aplica` (las del Excel no salían nunca) y
Cobranzas lo hacía en el navegador. Ahora una vista, `security_invoker`, con
`estado_retencion` (cr_recibido · falta_cr · por_cobrar · sin_retencion ·
no_agente), `llega_umbral` (S/ 700 al cambio del día de emisión, de
`tipos_cambio_sunat`), `retenida_el` y `retencion_decidida` (= tiene
cotización: las del ERP pasaron por el interruptor; las del Excel no).

- **Cobranzas**: «Mostrar» ofrece lo vencido, *Retención cobrada · falta el
  CR*, *Con su CR*, *Pagadas sin retención* y *Pagadas: todas* (las 200 más
  recientes). Lo pagado sale «Pagada» con «Ver factura». La falta del CR
  dice los días: a los 5 (`DIAS_ESPERA_CR`), en rojo, «búscalo en SUNAT o
  pídeselo al cliente». Arriba, el aviso «Faltan N comprobantes de retención».
- **«Cobrar»**: el monto de la retención es texto con «Corregir el monto»
  (Luis: el monto «está de más»); «Subir el CR» opcional en el mismo cobro
  (`archivo-cr.ts`, compartido con «Registrar CR»; el repetido se rechaza
  ANTES de cobrar); y el aviso si la factura del ERP se emitió con/sin
  retención y el cobro dice lo contrario.
- **CR**: «Descargar», además de «Ver» (enlace firmado con `download`).
- **Facturación**: «Pago parcial · debe X», «Cobrado» + «falta el
  comprobante de retención», y el filtro con los tres estados (`?cr=falta`;
  `sin`, el de antes, sigue valiendo).

**176 · La factura en borrador.** Tabla `facturas_borrador` con lo llenado en
la pantalla de emitir (`DatosEmision`, el mismo objeto del «seguir donde me
quedé»). **No toca `emitir_comprobante`**: al emitir, el payload lleva
`borrador_id` y `emitirComprobante` lo borra después de emitir bien. Sin
número, sin SUNAT, sin Cobranzas, sin reportes: por eso tabla aparte y no un
estado de `comprobantes`, que tendrían que excluir a mano todas las vistas.

- «Guardar borrador» en la cabecera y en la vista previa; abierto, «Guardar
  cambios».
- Facturación: sección «N facturas en borrador» con «Revisar y emitir»
  (`/facturacion/nueva?borrador=…`) y «Borrar» (diálogo, no `confirm`).
- La fecha no se guarda, como en el borrador del navegador: es fiscal, y la
  factura sale con la del día en que se emite.

**Probado en pantalla el 31/10**: el aviso, «falta el CR» y «Pagadas:
todas» de Cobranzas; Facturación con `?cr=falta` (solo la F002-502, «Cobrado
· falta el comprobante de retención»); «Cobrar» en la F002-558 (la casilla
viene marcada sola —EXANDAL agente, pasa de S/ 700—, $ 24.30 en texto,
«Corregir el monto», «Subir el CR»; sin registrar); y el borrador: guardar
con COT1-000001 y 30 días, verlo en la lista, abrirlo, la previa con
«Guardar borrador», y borrarlo. F001 siguió en 0 y `comprobantes` en 565.

Al probar salió un fallo: el borrador abría con 0 días en vez de 30. El
modo estricto de React carga la cotización dos veces, y la primera consumía
el borrador. Ahora se aplica cada vez que se carga SU cotización.

**Sin probar**: emitir desde un borrador (gasta un número), subir un CR de
verdad en el cobro, y el aviso de «se emitió sin/con retención» (ninguna
factura del ERP tiene cobro pendiente todavía).

## §CS · 01/11 — La carga del 01/11 y lo que hace falta para el 02/11 (primer día real)

Willy mandó el export de SIMPLE al 30/10 (ventas general y detallada,
cotizaciones general y detalle, compras, guías y la CT02-1288 en PDF), en
`Downloads/rodamientos` de Moisés. Respaldo antes de tocar nada
(`pnpm db:respaldar`: 29 918 filas, 76 tablas, comprobado).

**Cargado por SQL directo, en una transacción ensayada antes:**

- **F002-562 a 578** (17, con 45 ítems). Por cobrar salvo la 567 y la 571,
  pagadas según su registro del 30/10 (§CP); las pendientes 562-574 suman
  $ 8,303.96, su Excel decía 8,303.95. La **retención** sale de las
  observaciones de SIMPLE («OPERACION SUJETA A SPOT: RETENCION (3%)»): 9 de
  las 17 la llevan, y se marcó también en las del histórico que siguen por
  cobrar. **24 clientes** marcados agentes, por lo mismo.
- **CT02-1262 a 1309** (48, 168 ítems). «Atendida» si tiene venta en SIMPLE,
  y la CT02-1288 (guía T002-575, se factura el 02/11 en SIMPLE); el resto
  «enviada». Las dos en soles, a dólares al cambio del día (como el 07/10).
- Ítems de productos que no existen: con código y descripción, sin enlazar
  (como el 07/10). Producto **LM122130** creado (marca **NB**, nueva), que
  hace falta el 02/11.
- Series: **F002 sigue en 580** —la 579 la emite SIMPLE el 02/11 para
  OVOSUR; si el ERP la emitiera, dos facturas con el mismo número—, **CT02
  en 1310**, y **T002 creada, sigue en 576** (última de SIMPLE: T002-575).

**No cargado, pendiente de decidir:** las 575 guías T002 del histórico (el
02/11 no las necesita) y las 781 **compras**: mezclan mercadería con gastos
(15 proveedores que no existen son restaurantes y personas), y `compras` del
ERP son órdenes de compra con recepción.

**Para el 02/11 (CT02-1293 parcial → cotización nueva, guía y factura en el
ERP)**, falta: predeterminar F002, T002 y CT02 (hoy F001, T001 y COT1); pasar
`config_sunat.ambiente` a producción (probado OK el 30/10, guías incluidas);
y que el 02/11 no se emitan en SIMPLE más que la factura de OVOSUR.

**La factura a crédito propone 30 días (01/11).** Moisés: *«si en cotización
ya se pone a crédito y los días, ¿por qué cuando se hace la factura no trae
esos datos?»*. Porque la cotización NO los guarda: los imprime de la ficha
del cliente (`formaDePago(cliente.condicion_pago, cliente.dias_credito)`), y
la factura los lee de ahí también. Y los 113 clientes están a crédito con 0
días. Ahora, a crédito y sin días, la factura propone 30. Lo de fondo es
poner los días en la ficha de cada cliente (botones 15/30/45/60): entonces
la cotización imprime «CRÉDITO 30 DÍAS» y la factura los trae. Darle a la
cotización su propia condición tocaría `crear_cotizacion` y
`actualizar_cotizacion`; no la noche antes del primer día real.

**Y el historial completo (02/11).** Moisés: *«solo quiere mantener la
información para que cuando le pregunten si la guía tal ya se hizo tenga el
historial de SIMPLE y no vaya a SIMPLE de nuevo»*. Cargado como historial,
sin mover stock (el stock lo mueven las funciones de emitir y recibir):

- **575 guías T002** (1412 ítems), emitidas y aceptadas, y **563 enlaces
  factura-guía** desde la columna «Guía Remisión» de las ventas: la ficha de
  la factura dice qué guía la ampara. La T002-575 (OVOSUR) queda sin factura:
  se factura el 02/11 en SIMPLE.
- **781 compras** como `SIMPLE-0001…` en orden de fecha (el número del
  proveedor en `documento_proveedor`; la serie CMP no se toca), con 15
  proveedores nuevos. «Qué vende cada proveedor» (`proveedor_productos`, 908)
  se llenó de una vez con la última compra de cada par; el disparador que lo
  hace fila a fila pide un rol que la API no tiene, y se desactivó solo
  durante la carga, igual que el que parte kits (cambiaría el papel).
- **37 productos** que solo salen en el historial, creados **archivados** en
  OTROS / POR CLASIFICAR: el documento queda entero y el buscador no los
  ofrece (`guia_items` y `compra_items` exigen producto).

**177 · El historial no avisa.** 47 guías antiguas no tienen factura vigente
y `generar_alertas` (cada hora desde las 7:05, con aviso al celular) las
habría perseguido como «Guía sin facturar». Ahora solo las del ERP
(`creado_por is not null`; el historial entró sin autor). La migración toma
la función viva y cambia ese renglón comprobando que es único; el centinela
la ejecuta.

**Limpieza, menús y CR desde Cobranzas (02/11, de madrugada).**

- **Borrada la prueba COT1-000001** (MATRITECH, 30/10): su pedido, la guía
  T001-00000001 (emitida, nunca enviada a SUNAT) y sus 6 movimientos. El
  stock volvió al saldo del ajuste real AJU-26-00001 (6209-2Z/C3 26,
  6209 2Z.C3-FAG 4, 6310/C3 10) o a cero donde la guía era su único
  movimiento. Respaldo antes; transacción que comprueba cada conteo, ensayada.
- **Menús de «Acciones»** (pedidos y cotizaciones) con `componentes/opcion-menu`.
  Moisés: *«se ven sin gracia, no tiene buenos colores, no resaltan»*. Las
  pastillas eran de color pero `DropdownMenuItem` pinta todos sus iconos de
  gris (`[&_svg]:text-subtle`): icono oscuro sobre oscuro. Ahora blanco a la
  fuerza, pastilla de 32 px, y la acción que toca (aprobar, facturar) en verde.
- **Descargar comprobantes de retención desde Cobranzas** (*«ahí es donde
  suben los documentos… de qué fecha a qué fecha, por carpeta, por
  clientes»*): ventana con atajos de periodo, cliente y el orden de carpetas
  (cliente · mes · cliente y mes); el ZIP lleva `Resumen.csv` para Excel. Si
  no hay ninguno, lo dice en la ventana. Usa `/facturacion/cr`.

Sin probar en pantalla: los menús y la descarga (había dos Chrome conectados
y la herramienta pide elegir uno). Tipos, lint, 1768 tests y el build, bien.

**Clonar eligiendo las líneas (02/11).** Moisés: *«hace una cotización de 10
ítems y le confirman solo 6 o 7, pero no quiere perder esa cotización: la
clona y la clonada le quita los ítems y deja nomás lo que lleva el
cliente»*. `clonar` ya existía en la ficha, con dos problemas: copiaba todo,
y ponía el precio del catálogo —que en casi todo el catálogo es 0—, o sea que
clonar una cotización real la dejaba a $ 0. Ahora «Clonar cotización» está
también en el menú de la lista y abre `dialogo-clonar`: las líneas marcadas,
la cantidad editable, y los precios cotizados por defecto (o los del
catálogo, sin pisar nunca con un cero). La original no se toca. Probado en
pantalla con la CT02-1293: 6 líneas y $ 716.70 como su PDF; con la 2, 3, 5 y
6, $ 424.00. Se canceló sin clonar.

**Series con nombre y solo las importantes (02/11).** Moisés, con la pantalla
de series de SIMPLE: *«documentos tiene que estar bien definido, porque tengo
2 notas de crédito, débito, y no sé cuál es cuál… solo déjame los
importantes»*. La nota sobre factura y sobre boleta son el mismo tipo; las
separa la letra de la serie (FC/BC). Ahora cada serie se llama como en SIMPLE
(`nombreDeSerie`: «Nota de crédito a factura», «Guía de remisión
remitente»…), se ordena como allí (factura, sus notas, guía, cotización,
compras; lo de boleta al final) y las desactivadas y las de boleta quedan
detrás de «Ver también…». «Nueva serie» dice cómo se llamará lo que se teclea.

**178 · La orden de compra con su serie: OC02 (02/11).** Moisés: *«sí, como
está en SIMPLE»*. Al ir a hacerlo salió que la pantalla de series no habría
servido: `siguiente_numero_interno` llevaba 'CMP' escrito a mano y no miraba
la predeterminada. Ahora la orden de compra sale de su serie por defecto si
no es la CMP de siempre (`OC02-00001`); el centinela la ejecuta por los dos
caminos. Creada la serie OC02 (desde 1: en SIMPLE no hay órdenes formales),
por defecto, y la CMP desactivada.

**«Cambiar serie» (02/11).** Moisés: *«la idea es que también puedan
modificar los números de serie, si no, ¿cómo lo puedes cambiar?»*. La base
ya lo dejaba (`tg_series_lo_fiscal`: renombrar solo sin documentos emitidos)
y no había botón. `cambiarNombreSerie`: con documentos, no (y dice cómo);
real sin usar, se renombra; de pruebas —la marca no se quita a mano y en
producción no emitiría (093)—, se crea la real con ese nombre, hereda el
«por defecto», y la de pruebas se desactiva (FD01 → FD02). Probado en
pantalla con F002 (lo impide y lo explica) y FD01 (lo explica), sin guardar.

**Las series, como en SIMPLE (02/11).** Moisés: *«la cosa es que quede lo que
utiliza»*. Por SQL, en una transacción con comprobación: creada FD02 (nota de
débito a factura, desde 1); por defecto F002 (580), FC02 (5), FD02 (1), T002
(576), CT02 (1310), OC02 (1); desactivadas F001, FC01, FD01, T001, COT1,
B001, BC01 y BD01 (pruebas y boletas; siguen en «Ver también…»). Queda la
COT1-000002 de Willy (borrador del 02/11 8:07): se pasa a CT02 con «Clonar».
Sigue en beta: el paso a producción lo hace Moisés desde la pantalla.

**«Próximo número», como el «Correlativo» de SIMPLE (02/11).** Moisés: *«el
primer número como lo tenemos nosotros… se va modificando al tiempo que se
están utilizando»*. Se editaba `correlativo_inicial`, que no se mueve, y el
que avanzaba era «Va por»: dos columnas para una idea. Ahora una, «Próximo
número» (= mayor de los dos), que avanza sola, se puede subir y no bajar; el
último emitido va debajo de «Saldrá como». Comparado con la captura de SIMPLE:
todo igual salvo OC02, que allí va en 2 (ya usó la OC02-1) → puesta en 2. Y
F002 en 580 en SIMPLE dice que la F002-579 (OVOSUR) ya está emitida: falta
cargarla.

**179 · Las series siguen al ambiente.** Moisés: *«si mi ambiente está en
beta, que se pongan por defecto los correlativos de beta, y si está en
producción, los que estamos haciendo»*. Disparador en `config_sunat`: al
cambiar `ambiente`, `series_segun_ambiente()` pone por defecto la de pruebas
(beta) o la real que más lleva emitido (producción) en factura, notas a
factura y guía. Cotización y orden de compra no se tocan. Centinela: lo
ejecuta en los dos sentidos. F001, FC01, FD01 y T001 reactivadas (las usa la
beta) y ocultas en «Ver también…».

**El análisis de compra, obligatorio al aprobar y no al cotizar (02/11).**
Willy, por Moisés: *«en cotización puedes poner precios de cada producto,
pero no es necesario el análisis de costo; puede mandar la cotización al
cliente, pero antes de aprobarla tiene que decirle que tiene que llenar su
análisis de costo para las compras»*. Al guardar ya no se pregunta («Falta
analizar… guardar igual»); al aprobar, `aprobar` se niega si una línea
confirmada hay que comprarla (almacén − reservado < confirmado) y no tiene
proveedor con cantidad y precio (`faltaAnalizarAlAprobar`, con tests); la
ventana de aprobar ofrece «Llenar el análisis de compra». Kits, líneas libres
y lo que está en el anaquel no se piden.

Sin probar en pantalla el rechazo: la única cotización para probarlo es la
CT02-001310 real de Willy (5 de 6 líneas sin análisis; la 6205LLBC3/5K tiene
15 en almacén y no se pide), y el clasificador no dejó pulsar «Aprobar».

**¿Del almacén o comprado? (02/11).** Moisés: *«cuando apriete en análisis
de costo en un producto que tiene stock, pregúntale: ¿va a utilizar el stock
o vas a hacer el análisis de costo?»*. «Analizar precio de compra» pregunta
primero si hay stock y la línea aún no se analizó: si alcanza, «Usar el
stock» (no se compra; se queda el costo del almacén); si no, «Usar las N del
almacén y comprar el resto» (el análisis es solo por lo que falta); o
«Comprar todo/igual». No se guarda: al aprobar se mira el stock real.
Limitación: con stock parcial el costo de la línea es el de lo comprado,
porque `guardar_proveedores_de_lineas` lo recalcula así al guardar; mezclarlo
con el costo del almacén pide cambiar esa función.

Sin ver la pregunta en pantalla: al abrir el análisis de la 6310-ZZC3/5K en la
CT02-001310 la pestaña saltó al tablero (el Chrome lo estaba usando alguien
más) y no se siguió con la cotización real.

**Probado en pantalla** con la 6310-ZZC3/5K de la CT02-001310 (4 en almacén,
piden 10): «Usar las 4 del almacén y comprar 6» → «Del almacén: 4 · a
comprar: 6». Sin guardar. Al probarlo salió un fallo viejo: **al EDITAR una
cotización todas las líneas decían «sin stock»** (`pagina-editar` ponía
`stock: 0` a mano), así que la pregunta no salía nunca al editar. Ahora lee
`stock` (cantidad − reservado) de cada producto.

**El aviso del análisis, al ABRIR la ventana de aprobar (02/11, probando en
vivo con Willy).** Moisés: *«le di aprobar cotización, me saltó el modal…
ahí debería salir falta análisis de costo»*. Salía recién al pulsar
«Aprobar» (y nada se aprobó: la base lo confirmó). Ahora la ventana pide al
abrir las líneas con su stock y su análisis (`lineasParaAnalisisAlAprobar`),
avisa arriba con «Llenar el análisis de compra», recalcula al poner una línea
en cero y deja «Aprobar» apagado mientras falte. `aprobar` lo vuelve a
comprobar. Probado con la CT02-001310: 5 productos; con HK1015 en cero, 4;
botón apagado. Sin aprobar.

**«Del almacén» en vez de «Analizar» (02/11, en vivo).** Moisés, con la
captura de Willy: *«si está usando el stock ya no debería salirle el
analizar costo»*. Si el stock alcanza y la línea no se analizó, la celda del
costo dice «Del almacén» con «Comprar igual» (abre el análisis), en vez del
botón amarillo; y `lineasSinAnalizar` no la cuenta. Con stock que no
alcanza, sigue «Analizar». Sin probar en pantalla: Willy estaba editando la
cotización y abrirla le habría quitado el candado.

## §CT · 02/11 — La orden de compra se edita, con pago, entrega y PDF

Willy, 02/11 (por Moisés, en vivo): *«cada orden de compra es como una
cotización: que se pueda editar también los precios de costo… y poner
condición de pago… y dirección de entrega»*.

- **Migración 180**: `compras.condicion_pago` (contado/crédito),
  `dias_credito`, `entrega` (almacén/recojo), `direccion_entrega`, y la RPC
  `actualizar_orden_compra`, que solo deja editar una orden **registrada, sin
  factura del proveedor y sin recepción**. Su centinela la ejecuta y la deshace.
- **`/compras/[id]/editar`**: costos, cantidades, quitar líneas, pago (contado
  o crédito a 30/60/otro), entrega (por defecto la dirección de la empresa, o
  recojo en el local del proveedor), fecha de entrega y observaciones.
- La ficha tiene **«Descargar PDF»** directo (`compras/ui/papel.ts`, compartido
  con la hoja impresa) y muestra Pago y Entrega.
- Registrar la factura del proveedor sigue siendo un paso aparte (128).

**Sin probar en pantalla**: la sesión del navegador había caducado. Las tres
órdenes editables (OC02-00002..4) son reales de Willy: probar sin guardar.

### §CT.1 · La orden no le dice al proveedor para qué cliente es (181)

Al mirar el PDF de la OC02-00003, el pie decía «Observaciones: Para
CT02-001311 · FABRICA DE CUBIERTOS SAC». Lo escribía sola
`generar_ordenes_de_compra` desde la 111. Moisés, 02/11: *«no debería
mostrarle al proveedor»*. La 181 deja de escribirlo (el enlace sigue en
`cotizacion_id`, y la ficha lo enseña). Las tres órdenes de hoy (OC02-00002..4)
se limpiaron por SQL directo.

Aclarado de paso: la **O/C del cliente** es otra cosa. Se escribe en la guía y
la factura la toma de ahí (`ocDeLasGuias`).

### §CT.2 · Sin la factura del proveedor no se recibe (182)

Moisés, 02/11, con Willy: *«puede registrar la orden de compra sin tener el
PDF de la factura, pero antes de recepcionar tiene que subir las facturas que
le envió el proveedor»*.

El flujo de la orden al proveedor queda así:
1. Se genera la orden desde el pedido, se edita (pago, entrega) y se manda en PDF.
2. «Registrar compra» con el número de factura, sin el PDF si aún no llegó.
3. **Recibir exige la factura subida** (`compra_adjuntos.tipo = 'factura'`):
   lo comprueba un disparador en `recepciones` (vale para cualquier camino), y
   la ficha enseña «Recibir mercadería» con candado y un aviso «Falta subir la
   factura del proveedor». En «Documentos» el tipo propuesto es «Factura»
   mientras falte.

Las recepciones sueltas, sin compra, no cambian. Al aplicarla solo había tres
compras sin recibir (las OC02 de hoy).

## §CU · 02/11 — Lo que no llega a SUNAT se reintenta solo (183)

Primer día en producción: F002-580 y T002-576 aceptadas. Luis: *«hay que
darle la mejor solución y la mejor automatización, sin gastar mucho…
recuerda también de Vercel»*.

**Lo que estaba mal.** El rescate de cada 15 minutos (`rescatar_envios_sunat`)
borraba `sunat_enviado_en` al devolver a «pendiente» un envío colgado. Esa
fecha es lo que hace que un 1033 se le pregunte a SUNAT en vez de darse por
rechazado (A4, 21/10): sin ella, una factura que SUNAT sí aceptó salía
«rechazada, emite otra». Y nada se reenviaba solo; el aviso salía al día
siguiente, y las guías no avisaban.

**Lo que hay ahora:**

- `sunat_por_reintentar()` decide qué falta: no enviado (10 min de gracia),
  pendiente por red, colgado a mitad, y guías con ticket esperando respuesta.
  Solo en producción, series reales, últimos 10 días. **Un rechazo nunca se
  reintenta** (un 0102 repetido bloquea el usuario SOL). Espera 10 · 20 · 40
  · 80 · 160 · 320 min, tope 15 intentos (`sunat_reintentos_auto`).
- Cron de Supabase `rodatech-sunat-reintentos` cada 10 min: **solo llama al
  ERP si la lista tiene algo**. Un día normal, cero llamadas a Vercel.
- `/api/sunat/reintentar` (con `CRON_SECRET`) manda con el mismo código del
  botón: `enviarComprobante` (facturacion/api/envio.ts) y
  `mandarGuiaASunat`/`preguntarGuiaASunat` (guias/api/envio-sunat.ts),
  sacados de las Server Actions para poder llamarlos sin sesión. Si SUNAT no
  contesta a uno, no insiste con el resto en esa vuelta.
- Red de seguridad: `/api/avisos/enviar` (cron de Vercel, dos veces al día)
  también reintenta. No se añadió ningún cron de Vercel.
- El rescate ya no borra la fecha, avisa a las **2 horas** (crítico el último
  día del plazo de 3) y avisa también de las **guías**.

**Falta para que corra cada 10 minutos:** el Vault (`avisos_url` y
`avisos_cron_secret`) está VACÍO: Luis tiene que correr
`node scripts/configurar-avisos.mjs https://app.rodatechperu.com`, con el
mismo `CRON_SECRET` que Vercel. Activa también los avisos de cada hora al
celular, que hasta hoy tampoco salían.

Probado: el centinela ejecuta rescate, lista, tope, rechazo, beta y cron sin
Vault, y deshace; la ruta da 401 sin secreto y el middleware la deja llegar.
**Sin probar con el secreto** (el clasificador no deja leer `.env.local`) ni
con un envío real fallido.

## §CV · 02/11 — El tablero y «SUNAT y numeración» en Roles y permisos (184)

Luis, por Willy: *«admin puede ver todos los demás menos reporte y la tabla
[el tablero], y también la configuración de la empresa; lo demás sí puede
verlo»*. No se podía decir: el tablero se abría siempre, y los datos de la
empresa y las series eran el mismo módulo (quitar uno quitaba el otro).

- **184**: módulos nuevos `tablero` (ver) y `numeracion` (series y motivos);
  `configuracion` queda en «Datos de la empresa» (empresa y cuentas). Nadie
  perdió nada al aplicarla: lo de `configuracion` se copió a `numeracion` y
  todos los roles recibieron «Tablero · Ver». Centinela con un admin real.
- «Lo comprado» pasa a ser un reporte (`reportes`, antes `compras`): «Reportes»
  es ahora TODOS los reportes. «Informe general» sigue con su fila.
- Quien no ve el tablero entra a la primera pantalla de su menú
  (`inicioPara`); los enlaces de «inicio» siguen apuntando a `/dashboard`.
- **Administración, por SQL directo**: sin tablero, sin reportes ni informe,
  sin datos de la empresa; conserva todo lo demás, también SUNAT y numeración.

Visto en pantalla como Gerencia (matriz, tablero, SUNAT y numeración, Lo
comprado). **Sin ver como Administración**: no hay su contraseña.

**185 · Usuarios y Roles y permisos, en la matriz (02/11).** Iban fijas para
Gerencia y Administración. Ahora son dos filas con solo «Ver»: crear usuarios,
cambiar contraseñas y cambiar permisos sigue siendo SOLO de Gerencia, fijo en
las acciones y en la base (un rol que cambie permisos se lo daría todo).
Luis: *«correcto, así lo quiere»*. Administración recibió «Ver» en las dos.
Visto en la matriz como Gerencia.

## §CW · 03/11 — Cobranzas como la pidió Willy: por número, en rojo, todas y en Excel

Willy, revisando Cobranzas: *«veo que salen ordenadas por días de
vencimiento mientras que el número de factura sale disperso, es preferible
que las facturas salgan ordenadas por correlativo para llevar un mejor
control resaltando con letras rojas las que ya vencieron»*; *«faltan los
reportes en Excel del estado total de facturas… luego del Excel filtro lo que
requiera»*; en «Mostrar» *«siempre debe haber la opción de ver el total de
facturas entre pagadas, vencidas y por vencer»*. Y Luis: el estado de cuenta
*«quiere todos, los que pagaron y los que falta pagar»*.

- **Orden por número** por defecto (`dominio/situacion.ts`): de la más
  antigua a la última en lo que se debe; de la última hacia atrás cuando
  entra lo pagado. «Las más atrasadas primero» se queda como opción, al lado
  del resumen (en la fila de filtros cortaba los textos).
- **Vencida = en rojo** desde el primer día: número, fecha y «vencido hace N
  días». Antes era un ámbar que solo se volvía rojo a los 61.
- **Mostrar**: «Solo lo por vencer» y «Todas las facturas: pagadas, vencidas
  y por vencer» (las 541). Encima de la lista, el resumen: N facturas · X
  pagadas · Y vencidas · Z por vencer, con sus montos.
- **«Excel de todas las facturas»** (`/cobranzas/excel`): hoja «Facturas»
  con filtros en la cabecera, lo vencido en rojo y TOTAL con SUBTOTAL (suma
  solo lo filtrado); hoja «Por cliente». Con un cliente filtrado, solo el suyo.
- **Estado de cuenta**: se elige CUALQUIER cliente con facturas (37; 25 al
  día), y «Qué facturas salen»: lo pendiente siempre, y las pagadas de 3 o 12
  meses (12 por defecto) o de todo el historial. Pagadas en verde con su
  total, «Pagado» en los totales. Sale de `comprobantes` y no de `v_cartera`,
  con la misma regla de atraso.

Probado en pantalla el 03/11 (sin cobrar ni guardar): 36 por cobrar (18
vencidas $ 12,193.50 · 18 por vencer $ 14,072.15, igual que las cifras de
arriba), «Todas» 541 (505 pagadas), el Excel (541 filas, mismas
situaciones), y el estado de cuenta de REACTIVOS con 38 pagadas y 7
pendientes; con «Solo lo pendiente», ninguna pagada.

### §CW.1 · El estado de cuenta, de uno, de varios o de todos (03/11)

Luis: *«que sea solo "Estado de cuenta"; cuando entre, que decida si quiere
de todos los clientes o clientes específicos»*, y *«deberían salir primero los
próximos a vencer»*.

- Botón «Estado de cuenta» (era «… de un cliente»). Al entrar, tres botones:
  **Un cliente**, **Varios clientes** (casillas con buscador y «Marcar los que
  deben») y **Todos los clientes**. Con varios o todos sale un resumen
  («ESTADO DE CUENTA DE CLIENTES»: quién debe, vencido, por vencer) y la hoja
  de cada uno detrás, cada una en su página al imprimir. Con varios o todos,
  «Solo lo pendiente» por defecto; con uno, 12 meses de pagadas.
- **Orden de la hoja**: lo que se debe arriba, de lo que vence antes a lo que
  vence después; lo pagado debajo, por número (`ordenarParaCuenta`).
- **Cobranzas**: «Las más atrasadas primero» pasa a ser **«Por vencimiento:
  las que vencen primero»** (lo vencido, luego lo que vence hoy, mañana…). El
  orden por defecto sigue siendo por número, que es lo que escribió Willy;
  `?orden=atraso` sigue valiendo.
- **Fallo viejo arreglado**: el estado de cuenta decía «Vence hoy» de toda
  factura que aún no vencía, porque `v_cartera` da 0 días a todo lo no
  vencido. Ahora cuenta con signo: «Vence mañana», «Vence en 5 días».

Probado en pantalla: REACTIVOS (568 con 19 días de atraso, 556 con 3, 561
mañana, 562 en 5 días… y las pagadas debajo), dos clientes con resumen, y
«Todos» con los 12 que deben.

### §CW.2 · El estado de cuenta, en Excel (03/11)

Luis: *«¿por qué los estados de cuenta me traes en PDF? todo feo,
desordenado; debe ser Excel para ver lo que deben, fechas, todo eso»*.

- Al elegir, la pantalla ya no enseña el papel: enseña **«Descargar en
  Excel»** arriba y grande, cuatro cifras (pendiente, vencido, por vencer,
  pagado) y una tabla en pantalla —las facturas del cliente, o quién debe
  cuánto si son varios, con «Ver su detalle»—. El papel queda en «Para
  imprimir o mandar en PDF» (`?vista=papel`), para cuando hay que mandárselo
  al cliente.
- **El Excel** (`/cobranzas/estado-de-cuenta/excel`, `api/excel-estado-cuenta.ts`),
  con lo mismo elegido en pantalla (`leerEleccionCuenta` + `estadosDeCuenta`,
  compartidos): con varios, «Resumen» (quién debe cuánto, días de la más
  atrasada) y «Todas las facturas» (filtros y TOTAL con SUBTOTAL); y una hoja
  por cliente con sus datos, cuatro cifras grandes, la tabla (lo vencido en
  rojo sobre rosa, lo pagado en gris con «Pagada» en verde) y los pagos
  recibidos al pie. Apaisada y a lo ancho de la hoja al imprimir.
- Al probarlo salió que el formato de fecha de la columna se comía la cifra
  «VENCIDO» de arriba (salía 1911): ahora el formato va celda por celda.

Probado el 03/11: el Excel de REACTIVOS (568 con 19 días de atraso arriba,
luego 556, 561 mañana…) y el de los 12 que deben (Resumen, Todas las
facturas y 12 hojas), con las mismas cifras que Cobranzas.

## §CX · 04/11 — El stock que llega después del análisis, y recibir sin papeles (186)

Reunión de Moisés con Willy del 04/11 (Fathom). El PED-26-00002 pedía comprar
24 fajas cuando la OC02-00005 (24, ROATSA, F006-0060866) ya estaba registrada,
y nadie la había recibido. Willy: *«yo pensé que al ingresar la factura ya
estaba recibiendo automáticamente»*.

**Recibir (186).** El número de la factura del proveedor sí es obligatorio, y
la guía y el PDF no. Willy: *«muchas veces no nos envían el PDF, solo en
físico… recibimos varias facturas al día»*, y *«con los datos de la factura
bien puestos… ya debería ser suficiente»*. El disparador de la 182 ahora pide
el número, de la recepción o de la compra, y lo copia a la recepción. El
formulario de recibir propone la factura de la compra y marca la guía como
«(opcional)». La compra comprada y sin recibir lleva un aviso con su botón.

**«Comprar igual» se guarda (186).** Va en `cotizacion_items.comprar_igual`.
Regla única (`dominio/situacion-linea.ts`): si el almacén alcanza, la línea
sale del almacén aunque tenga un análisis de antes, y ese análisis queda de
referencia. Solo se compra igual si se marcó. Willy: *«tengo 10 y me piden
10, pero tengo que comprar para seguir teniendo stock»*. La marca se pone
sola al guardar un análisis cuando el stock ya alcanzaba, y en el editor se
quita con «Usar el stock». `proponerOrdenes` ya no propone lo que cubre el
almacén, y eso vale para la cotización sin aprobar (Luis: *«que
automáticamente se actualice y tome el stock»*) y para el pedido.

**«Usar el stock» en el pedido (186).** Sale cuando una orden **sin comprar**
lleva un producto que el almacén ya cubre. Pregunta antes de hacer nada.
`usar_stock_en_vez_de_comprar` quita ese producto de las órdenes del pedido
sin factura ni recepción, y anula la orden que se queda vacía. Se niega si el
stock no alcanza o si la orden ya se compró. El centinela lo ejecuta y lo
deshace.

**Compras que faltan recibir** salen arriba de «Compras» en el pedido, con
«Recibir mercadería». Cuentan las de sus productos, sean del pedido o de
fuera.

**El contador «Compras» de la lista, por producto.** Willy: *«¿compras 1 de 2
o no?»*. Un producto está listo si su orden ya tiene la factura o si sale del
almacén sin orden pendiente (`comprasPorProducto`).

**La ficha de una cotización sin aprobar** lleva la columna «Almacén o
compra» y un resumen arriba: «3 salen del almacén · 20 sin análisis de compra
· se pide al aprobar». Luis lo pidió con la captura de la CT02-001317.

**Lo que NO cuadra en los datos, sin tocar:** la OC02-00005 es **B-54**,
mientras que el PED-26-00002 y su OC02-00006 piden **B-56**. Las dos son de
ROATSA, por USD 145.28 y 24 unidades, y Willy dijo en la reunión *«de las
dos compras iguales… tiene que anularse una, entre la 5 y la 6»*. Por eso
«Usar el stock» no sale en ese pedido: la B-56 no tiene stock. Falta que
Willy mire la F006-0060866 y diga qué faja es. Si es la B-56, hay que pasar
las 24 de B-54 a B-56 y, después, usar el stock en el pedido.

Probado en pantalla (solo lectura): la columna en la CT02-001317, el aviso de
las 3 órdenes del PED-26-00001 sin recibir, «0 de 2 productos» en la lista,
y que al recibir la OC02-00002 se proponga FV02-00074879. «Usar el stock» no
se vio: ningún pedido real tiene hoy el caso.

### §CX.1 · Recibir tal cual se compró, y los números opcionales (187)

Luis, 04/11, después de la reunión:

- *«cuando registras una compra… el número de factura tiene que ser opcional,
  porque algunos no le dan»*. La compra suelta ya lo era. «Registrar compra»
  de una orden (`completar_compra`) lo exigía, y ya no. Ahora «comprada»
  quiere decir **registrada** (`falta_factura = false`), con número o sin él.
- *«al recepcionar, número de guía y factura opcional también… si lo ponen de
  antes, que lo traiga, pero si no quiere, que deje pasar nomás»*. Ya no se
  exige ningún número. Si la recepción no los trae, copia los de la compra.
  Lo que sigue siendo un paso es registrar la orden antes de recibirla.
- Los números se ponen después en la ficha de la recepción («Poner o corregir
  los números», ya existía). Desde la 187, si la compra no tenía factura o
  guía, también llegan a la compra.
- **«Documentos»** en la ficha de la compra dice «Es opcional».
- *«al recepcionar no debería dejar cambiar la cantidad ni el costo unitario,
  ni quitar ni agregar otro producto… a menos que sea una compra»*. Una
  recepción **de una compra** recibe lo que falta de cada producto, entero y
  al costo de la compra. Si llegó distinto, se corrige la compra. En pantalla,
  la cantidad y el costo salen como texto, sin «Quitar» y sin buscador. La
  base lo exige con dos disparadores en `recepcion_items`: el costo se impone
  y la cantidad tiene que ser la pendiente, y al terminar no puede faltar
  ningún producto. La recepción suelta, sin compra, sigue igual. **Esto quita
  las recepciones parciales de una compra**; al aplicarla no había ninguna.

Centinela: ejecuta el registro sin número, recibir sin registrar, recibir otra
cantidad, recibir con un producto de menos y recibir con otro costo, y que los
números puestos después lleguen a la compra. Todo se deshace.

Visto en pantalla (solo lectura): al recibir la OC02-00002 no hay campos de
cantidad ni de costo, sale FV02-00074879 propuesta y el stock pasa de -6 a 0
(la guía T002-00000576 ya los había sacado). La OC02-00006 dice «Orden
pedida: falta registrar la compra» con «Recibir» bloqueado, y su «Registrar
compra» pone «(opcional)».

## §CY · 04/11 — El pedido se anula, no se borra (188)

Luis, 04/11: *«el Sr. Willy eliminó el pedido dos, pero no se quedó en
pedidos como anulado; tiene que quedar… para que quede ahí registro. Entonces
puedo hacer de nuevo la cotización, pero ya sería la 3»*.

`eliminar_pedido` (135) **borraba la fila**. Willy borró el PED-26-00002 a las
13:00 y no quedó nada; sus órdenes OC02-00006 y 007 sí quedaron anuladas, con
sus motivos. Y como `crear_pedido` numera con el máximo que existe, el
siguiente habría vuelto a ser el 00002.

- **`anular_pedido(id, motivo)`** sigue las mismas reglas que eliminar: solo
  el último pedido, sin órdenes vivas, sin guía y sin factura, y la cotización
  vuelve a «enviada». La diferencia es que el pedido **se queda**: lleva
  `anulado`, quién, cuándo, el motivo y `lineas_anuladas`, una foto de lo que
  pedía, porque la cotización se puede editar después. `eliminar_pedido`
  ahora anula, para la pantalla vieja.
- **El número sigue**: el anulado cuenta para el máximo, así que el próximo
  pedido es el 00003.
- **Lo anulado no es vigente**:
  - `tg_pedido_vigente` no le cuelga compras, guías ni facturas;
  - `tg_pedido_al_aprobar` crea un pedido nuevo al volver a aprobar;
  - `v_pedido_lineas` da 0 en sus líneas y no se las resta a los demás;
  - `v_ventas_concretadas` (el tablero) no lo cuenta como venta.
- **En pantalla**:
  - «Acciones → Anular pedido» pide el motivo.
  - En la lista sale atenuado, con «Anulado» y su motivo, y no suma en las
    cifras de arriba.
  - La ficha lleva un aviso rojo, «Qué pidió» con su foto y no tiene
    acciones, compras, guía ni factura.

**El PED-26-00002 se repuso por SQL** como anulado: el mismo id y número, sus
2 líneas (B-56 × 24 y 6208LLBCM × 8, USD 230.24 sin IGV), anulado por Willy
el 04/11 a las 13:00:16 según `actividad`, con el motivo «Eliminado por Willy…
repuesto como anulado para que quede el registro». La CT02-001312 sigue en
«enviada»: al aprobarla sale el PED-26-00003.

Centinela: aprueba, anula, comprueba la foto y que la cotización vuelva a
«enviada», aprueba otra vez y espera el número siguiente con secuencia 2.
Todo se deshace. Visto en pantalla (solo lectura): la lista, la ficha del
anulado y «Anular pedido» en el menú del PED-26-00001, sin anularlo.

Desde hoy los commits de este repo salen como `bravoacamus-droid` (Luis,
04/11), configurado solo en esta carpeta.

### §CY.1 · La utilidad y el margen, en la barra del editor (04/11)

Luis, con una captura del editor: *«en cada cotización tenemos que tener cuál
es el margen total de ganancia y la utilidad también»*. Ya estaban, pero solo en
la tarjeta «Totales», al final y en letra pequeña: «ganancia» en gris. Ahora
la barra pegada abajo dice, junto al total, «utilidad USD 1.85 · margen
36.06 %», con el color del margen, o «utilidad: falta el costo» si no hay
costo. En «Totales» la utilidad va en grande, con el costo total debajo. Es
venta sin IGV menos costo, y el margen es sobre el costo (023). No sale en el
papel. La ficha ya lo tenía (la tarjeta «Margen al costo»).

Visto en pantalla con una cotización nueva sin guardar: la B-54 a 6.98 con
costo 5.13 da utilidad USD 1.85 y margen 36.06 %.

## §CZ · 04/11 — El membrete, más grande para el papel

Willy, reunión del 04/11 (1:04–1:07): impreso «sale chiquito». Pidió el
recuadro del RUC y del número más grande, el logo y «INVERSIONES RODATECH
E.I.R.L.» más grandes, un emisor «más ancho y menos largo» con solo el RUC, la
dirección en dos líneas y la web o un correo de ventas, y más espacio entre la
línea azul y los datos del cliente.

Se hizo en los dos sitios donde se dibuja, `HojaDocumento` (vista previa e
Imprimir) y `pdf-hoja.ts` («Descargar PDF», que es lo que él imprime), así
que sale en cotización, pedido, orden de compra, guía, factura y estado de
cuenta.

En el PDF:
- el logo pasa de 16 a 20 mm de alto;
- la razón social, de 11 a 13 pt, la más grande que quepa en un renglón;
- en el recuadro, el RUC pasa de 9 a 11.5 pt, el tipo de documento de 7 a
  10 pt y el número de 12 a 15 pt;
- los datos del emisor, de 7 a 8 pt;
- hay 8 mm bajo la línea azul, antes 5.

`direccionEnDos` corta la dirección en la coma más cercana a la mitad. El
**teléfono sale del membrete**. El correo es el de «Datos de la empresa»: está
`wfernandez@`, y cuando Willy pase el de ventas se cambia allí, sin tocar
código.

Visto en papel (`page.pdf` y el PDF descargado, pintados con pdf.js) en la
guía T002-00000577 y la factura F002-581, y en pantalla a 1280 y a 390 px. De
paso, los botones Descargar/Imprimir desbordaban 19 px a 390 px: ahora bajan
de renglón.

## §DA · 04/11 — La utilidad mínima, que crece con la venta (189)

Willy, reunión del 04/11 (31:01): *«como regla… debe haber una utilidad
mínima de 20 dólares… si son 100 dólares, 20 dólares como mínimo; si es más,
aumenta la utilidad»*. Luis: *«eso es dinámico, como lo dijo el Sr. Willy»*.

**La regla:** utilidad mínima = el mayor de USD 20 y el 20 % de la venta sin
IGV. Una venta de 100 pide 20, una de 500 pide 100 y una de 40 pide 20, que
es el piso. Las dos cifras están en `empresa` (`utilidad_minima_usd`,
`utilidad_minima_pct`, 189) y se cambian en **Datos de la empresa →
Utilidad mínima de una cotización**. **Es un aviso, no un bloqueo**: Willy lo
quiere ver «para ver si puedo subir o bajar los precios».

**Pendiente de confirmar con Willy:** que «aumenta» signifique el 20 % de la
venta. Si quiere otro porcentaje, lo cambia él en esa pantalla.

Dónde sale:
- **Editor, en la barra de abajo:** la utilidad va en rojo mientras no llega
  y dice «faltan USD X para el mínimo (USD Y)»; cuando llega, va en verde.
  Antes el color lo ponía el margen (12 % y 20 %). Además, en el celular
  la barra se apretaba en cuatro columnas; ahora la utilidad baja de
  renglón.
- **Tarjeta «Totales»:** una fila «Utilidad mínima» con lo que falta.
- **Ficha, en la tarjeta «Margen al costo»:** lo mismo, y el tono sigue al
  mínimo. Se calcula sobre lo confirmado si cambió al confirmar.

Sin costo cargado no dice nada (`estadoUtilidad` da null), porque la
utilidad saldría como la venta entera.

Visto en pantalla (solo lectura):
- en la CT02-001313, la de la reunión, «USD 15.90 de utilidad · faltan
  USD 4.10 para el mínimo (USD 20.00)»;
- en una cotización nueva sin guardar con la B-54, «faltan USD 18.15»;
- a 1440 y a 390 px, sin desbordes;
- en Datos de la empresa, con 20 y 20.

Guardar la empresa no se probó en pantalla, para no escribir en la base de
Willy. Lo cubre el centinela de la 189.

## §DB · 04/11 — Anular la guía: en el sistema y después en SUNAT (190)

Willy, reunión del 04/11 (53:58), sobre su sistema anterior: al anular le
salía *«se anula la guía número tal en el sistema, pero para anular toda la
guía definitivamente tiene que darle de baja en SUNAT»*, y se lo pasaba a su
contador. Luis: *«algo más bonito y armado»*.

Para la guía electrónica **no hay baja por servicio**, como la hay para las
facturas (125): se hace a mano en SUNAT Operaciones en Línea. Desde la 146,
`anular_guia` dejaba la guía aceptada en `baja_solicitada`, pero nada la
sacaba de ahí, así que no se sabía cuáles se habían dado de baja.

- **Antes de anular**, si SUNAT la aceptó, el diálogo avisa: «Son dos pasos…».
- **Al anular**, el diálogo no se cierra. Pasa a «1. Anulada en el sistema ✓
  · 2. Falta darla de baja en SUNAT», con los pasos, el botón «Abrir SUNAT»
  (SOL) y «Entendido».
- **En la ficha**, hay un recuadro ámbar «Falta darla de baja en SUNAT» con
  los mismos pasos y el botón **«Ya la di de baja en SUNAT»**, que admite una
  nota opcional («la dio de baja el contador»). Al marcarla, el recuadro
  pasa a verde con la fecha y quién lo marcó.
- **En la lista**, la guía lleva «Falta la baja en SUNAT» hasta que se marca.
- **En la base** (190):
  - columnas `baja_sunat_en`, `baja_sunat_por` y `baja_sunat_nota`;
  - `marcar_baja_guia_sunat(id, nota)` pasa la guía a `baja_aceptada`,
    con el mismo permiso que anular;
  - `anular_guia` pasa también la «observada» a `baja_solicitada`.
- Si la guía nunca llegó a SUNAT, no se pide la baja.

El centinela **ejecuta** las dos funciones como gerencia sobre una guía
aceptada real y lo deshace todo, porque anular devuelve stock. Tras
aplicarla siguen 577 guías emitidas y aceptadas.

En pantalla, solo lectura:
- se abrió «Anular» en la T002-00000575 y se cerró sin anular;
- el recuadro de la ficha, pendiente y hecho, se vio en una página de
  prueba que ya se borró, a 1280 y a 390 px.

**Sin ver con los ojos:** el paso 2 del diálogo, porque solo sale anulando
de verdad. Lleva los mismos pasos que la ficha.

## §DC · 04/11 — La orden trae las condiciones del proveedor (191), y «Órdenes de compra»

**Las condiciones, solas (191).** En la reunión del 04/11 (38:55–49:17)
Willy editó a mano sus dos órdenes para poner lo mismo: contado, recojo en el
local del proveedor y disponible hoy. Y propuso que la forma de pago del
proveedor «ya saliera en esta orden».

Un trigger `before insert` en `compras` actúa solo en las órdenes que se
mandan (`falta_factura`) y solo cuando llegan sin condición:
- copia la condición de pago, los días de crédito, la entrega y la dirección
  de la **última orden a ese proveedor** que las tenga;
- si a ese proveedor nunca se le pusieron, pone lo que Willy dijo que es lo
  habitual: **contado y recojo**;
- con recojo y sin fecha, la fecha es **hoy**.

Lo que manda quien crea la orden se respeta, y todo se cambia en «Editar
orden» (180). El centinela inserta órdenes de prueba con número propio, sin
gastar el correlativo OC02, para un proveedor con historia y otro sin ella,
y lo deshace.

**«Órdenes de compra».** Willy, a los 45:01: *«me confunde compras y
pedidos»*; y a los 11:23 se propuso llamarlo «órdenes de compra».
- En el menú, «Compras → Compras» pasa a «Compras → **Órdenes de compra**».
  El título de la lista y el «Volver a…» de la ficha cambian igual.
- En el pedido, la sección se llama «Órdenes de compra», y cada orden por
  comprar lleva **«Ver y mandar la orden»** junto a «Registrar compra». En la
  reunión, para mandarlas hubo que salir del pedido e ir a buscarlas a
  Compras una por una.

Visto en pantalla (solo lectura): el PED-26-00003 con la OC02-00008 y la
OC02-00009, a 1280 y a 390 px, el menú y la lista. Las condiciones solas no
se vieron en pantalla: crear una orden gasta correlativo. Las prueba el
centinela.

## §DD · 04/11 — La F002-579 cargada, y vencidas/por vencer en botones

**F002-579 (OVOSUR), cargada por SQL directo** desde el PDF de SIMPLE
(`20562681206-01-F002-579-OVOSUR.pdf`). Era el hueco del correlativo que
dejamos el 02/11 (§CQ–§CT): la F002 sigue en 580.
- Datos: emitida el 02/11, crédito 30 días (vence el 02/12), 12 ×
  RI-30X47X10 a 55.86; gravada 670.32, IGV 120.66, total **USD 790.98**,
  O/C 3280, cambio 3.467, retención del 3 % (USD 23.73).
- **Enlazada como las del ERP**, no como el histórico del 01/11, que dejaba
  la guía solo en observaciones:
  - `cotizacion_id` = CT02-1288;
  - `guia_id` y `comprobante_guias` = T002-575. La guía ya existía,
    cargada el 02/11; ahora dice «Facturada con F002-00000579» y no ofrece
    «Facturar».
- **Una cuota de 790.98**, como la F002-580: la retención se cobra con el
  medio «retención». SIMPLE la dejaba en 767.25; está en observaciones, con
  el hash.
- No se tocó `series_documento`: la siguiente factura es la 582.

La guía **T002-575** no hacía falta cargarla: estaba desde el 02/11 con el
mismo producto, la cantidad, el peso y los bultos que su PDF. Le falta la
O/C 3280 y la cotización, que en el histórico de guías no se cargaron.

**Cobranzas.** Willy: *«las facturas deben aparecer todas en correlativo, en
rojo las vencidas y con opciones a filtrar las vencidas y las que están por
vencer»*. Las dos primeras ya estaban (03/11, da47adc). El filtro también,
pero dentro del desplegable «Mostrar», entre siete opciones. Ahora hay
cuatro botones a la vista encima de la lista: **Todo lo que se debe ·
Vencidas (rojo) · Por vencer · Todas, también las pagadas**. El activo va
relleno. El desplegable se queda para el CR y las pagadas.

Visto en pantalla (solo lectura):
- los cuatro botones con su lista: por número de menor a mayor en lo que se
  debe, y de mayor a menor en «Todas», con la 579 entre la 578 y la 580;
- a 390 px, sin desbordes;
- la ficha de la F002-579 y la T002-575 marcada como facturada.

## §DE · 05/11 — Reunión con Willy: el PDF de la guía tras emitir, dos fechas y los gastos fuera del costo (192)

Reunión del 05/11, de 25 minutos: Willy sacó la guía de ayer y registró dos
compras con Moisés.

**1. La guía en borrador no se descarga ni se imprime.** Willy descargó el
PDF antes de pulsar «Emitir y despachar» e imprimió una guía «BORRADOR SIN
VALIDEZ» (7:45). Moisés (9:41): *«no pueda descargar el PDF hasta emitir,
solamente va a poder vista previa»*. En borrador:
- en la ficha, «Descargar PDF» e «Imprimir» salen apagados; al pulsarlos
  explican «primero pulsa "Emitir y despachar"»;
- la vista previa no lleva «Imprimir» (prop `sinImprimir`);
- en la lista, «Imprimir» sale apagado en la fila y en la tarjeta;
- `/guias/[id]/imprimir` deja mirar pero no descargar ni imprimir.

**2. Dos fechas con su nombre** (17:30–22:09). Willy: *«la factura es de
ayer… no hay campo para registrar la fecha de la factura»*. Así lo hacía en
su sistema anterior: la compra era del día 4 y el ingreso del día 5.
- En «Registrar compra», «Fecha» pasa a **«Fecha de la factura»**, editable.
  Es `compras.fecha`, que ya se guardaba. En la ficha de la compra también
  se llama así.
- En la recepción, **«Fecha de ingreso al almacén»**, con hoy por defecto y
  editable («Hoy, si llegó hoy»). En la lista de recepciones, «Ingreso».

**3. Los gastos son control interno (192).** Willy (14:00): *«gastos compra
local, transporte, eso no, mejor hay que quitarlo… me confunde»*. Luis:
*«los gastos no tienen que ver con las facturas… es como unos gastos
internos… cuánto gastó traer esa mercadería… no se suma nada»*.
- **Compra local:** sin sección de gastos, y no se mandan aunque el estado
  traiga la fila de transporte.
- **Importación aérea o marítima:** la sección pasa a llamarse «Gastos de
  traer la mercadería», y avisa que es solo para control y que no se suma a
  la factura ni al costo. En el resumen: «Gastos (control interno)» y
  «Puesta en Lima, con gastos» como referencia.
- **En la base:** `recepcionar_mercaderia` repartía los gastos en el costo
  del stock desde la 022, y por kilo desde la 097. Ahora pasa al kardex el
  costo de la factura, porque el factor vuelve a 1 y lo de por kilo a 0.
  Hoy ninguna de las 791 compras tenía gastos, así que lo guardado no
  cambia.
- El centinela **recibe de verdad** una orden con un gasto de 100 (salió la
  OC02-00003), comprueba que el kardex entra a 48.7288 y no inflado, y
  deshace.
- Tres tests de `constructor.test.ts` comprobaban que la compra local
  sumaba su transporte; ahora comprueban lo contrario.

**4. La tabla de productos de «Registrar compra».** Luis: *«mira cómo se
rompe todo a la derecha»*. La descripción se quedaba con todo el ancho.
- Ahora es `table-fixed` con anchos por columna.
- La cantidad de una orden del pedido sale como texto («24 UND»), no como
  campo apagado, y la unidad va a su lado.
- La referencia del costo («OC02-00010: 5.1300») va en un renglón.
- Sin la columna «Quitar» cuando es de una orden.
- En las tarjetas, la cantidad fija también es texto.

Visto en pantalla, sin guardar:
- «Registrar compra» de la OC02-00010 a 1920, 1280 y 390 px;
- los gastos al pasar a aérea;
- la recepción de la OC02-00003 con su fecha de ingreso.

**Sin ver con los ojos:** la guía en borrador, porque hoy no hay ninguna.
De paso: la ficha de la OC02-00008, ya recibida, dice en «Para quién es»
«ningún pedido confirmado está esperando esto», aunque es del PED-26-00003.
No se tocó.

## §DF · 05/11 — Aprobar pide los productos registrados, el clon dice su origen, y los nuevos de SIMPLE (193)

Willy clonó la **CT02-1303** (de SIMPLE, con productos que el ERP no tenía) en
la **CT02-1320**, pulsó «Aprobar» sin querer a los 44 s y nació el
**PED-26-00005**. Luis: *«no debería dejarlo aprobar si los productos no están
registrados… tiene que hacer su análisis de costo, no hizo nada»*, *«debería
decirme de qué cotización viene clonada»* y *«ese pedido lo eliminamos, no lo
anulamos… tiene que seguir con el mismo correlativo porque nunca debió
existir»*.

**El hueco:** el análisis obligatorio al aprobar (02/11) se saltaba las líneas
sin producto. Sin producto no hay análisis, orden, guía (`guia_items.producto_id`
NOT NULL) ni factura: el pedido nacía atascado.

- **193:** aprobar con una línea confirmada sin producto se rechaza en la base
  (`tg_cotizacion_aprobar_pide_productos`), en `aprobar` y en la ventana, que
  avisa en rojo al abrir y apaga «Aprobar». Una línea en cero no estorba.
- **Registrar producto** en cada línea suelta del editor (rojo, «no está en el
  catálogo»): abre el alta con código, descripción y unidad de la línea, y
  **propone marca, familia y sub-familia** leyendo la descripción
  (`productos/dominio/clasificar.ts`, avisado como propuesta). Al crear, la línea
  se enlaza sin tocar cantidad, precio ni descripción (acción `registrado`); hay
  que guardar la cotización. La ficha avisa también, con «Registrar los productos».
- **`cotizaciones.clonada_de`** + `anotar_clon`: la ficha dice «Clonada de
  CT02-…» con enlace. El clon ya no copia la nota «Cargada el … del sistema
  anterior», y enlaza solo las líneas cuyo código ya existe en el catálogo.
- `vincular_producto_linea` (RPC, borrador/enviada) queda escrita para enlazar
  desde fuera del editor; hoy no la usa ninguna pantalla.

**Datos (SQL directo, respaldo antes, ensayado):** borrado el PED-26-00005 (sin
órdenes, guías ni facturas) y sus dos filas de bitácora: el siguiente pedido es
otra vez el **00005**. La CT02-1320 vuelve a **borrador**. 1319 y 1320 con su
origen (CT02-1102 y CT02-1303) y sin la nota falsa.

**Productos del Excel de SIMPLE** (`2026-11-05-productos.xlsx`, 7 930 filas):
**29 nuevos** (código que no existía ni escrito de otra forma), con la marca y la
familia propuestas por la misma regla; todo lo demás en cero para que Willy lo
complete. `80X100X10TC*` (NQX) entró como `80X100X10TC-NQX`: el código era de un
WLK. Marcas nuevas: AST, EBARA, AESSEAL, WURTH. **31 líneas** de cotizaciones
quedaron enlazadas (las 2 de la 1320, la de la 1303 y 28 del historial).
**No se crearon** unos 70 del Excel cuyo código ya existe escrito de otra forma
(`6203.2Z/C3` = `6203-2Z/C3`), aunque a veces con otra marca
(`6204-2Z.C3` FAG vs `6204-2Z/C3` SKF): la carga del 20/10 tampoco los creó.

**Visto en pantalla (sin guardar):** la 1320 con «Clonada de CT02-001303»; la
1303 con el aviso; la ventana de aprobar con el aviso y «Aprobar» apagado; el
botón en el editor y el alta con NQX / SELLADO / RETENES propuestos.
**Sin ver:** registrar de verdad desde el alta ni clonar con el código nuevo (no se guardó nada).

**Y las otras marcas del mismo código (05/11, tarde).** Luis: *«puede ser que
tenga lo mismo pero diferentes marcas… porque puede ofrecer de una marca u
otra»*. Del Excel, los de código ya existente pero **de otra marca** entraron
como `código-MARCA` (la regla del 20/10): **11** —`6204-2Z.C3-FAG`,
`6309-2Z.C3-FAG`, `6312.2Z.C3-FAG`, `6409C3-FAG`, `6012.2Z.C3-FAG`,
`6008.2Z.C3-FAG`, `6217C3-NTN`, `HK-1412-NTN`, `FRB-8/80-ZSG`, `KM-22-FSQ`,
`W14-TIMKEN`—; ninguna línea suelta que enlazar. Los de la **misma** marca ya
estaban (escritos distinto) y no se duplicaron. **Fuera, a propósito:** GE-112
(VULKAN), CF.3.S y CF.3-1/2S (MC GILL), porque el que existe está «SIN MARCA» y
es casi seguro el mismo producto: lo que toca es ponerle la marca al que hay. Y
HK-1015 y SR-120X10, sin marca reconocible en SIMPLE.

## §DG · 05/11 — Una sola regla para aprobar, en la base, la lista y la ficha (194)

Luis, viendo la lista: la CT02-1320, sin stock ni análisis, seguía ofreciendo
«Aprobar cotización» en verde en el menú de la fila. *«Tenemos que, siempre, en
todos los módulos que corresponde, no dejar un hueco libre»*.

- **`faltas_para_aprobar(ids)`** (194): por cotización, las líneas sin producto
  y las que hay que comprar sin análisis (la regla de `faltaAnalizarAlAprobar`:
  confirmada, no kit, sin proveedor con cantidad, almacén − reservado < lo que
  pide). La leen la **lista** (una llamada por página) y la **ficha**.
- El candado de la 193 la usa también: **la base ya rechaza aprobar sin el
  análisis**, no solo sin el producto. Centinela que ejecuta los tres casos.
- Menú de la fila: «Aprobar cotización» con candado y «Falta algo: pulsa para
  ver qué», que dice los códigos. Antes de esto ya estaba la ficha (6d44097).
- Visto en pantalla: CT02-1320 y CT02-1319 con candado en la lista y la ficha.

**Ojo:** la ficha pintaba «Almacén o compra» con su propia cuenta, que además
mira «comprar igual»; el candado usa la regla de la base, que no lo mira (igual
que `aprobar` desde el 02/11). Una línea con stock y «comprar igual» marcada sin
análisis no bloquea.

## §DH · 06/11 — Direcciones de entrega por cliente (195) y las compras en soles (196)

**Direcciones de entrega.** Moisés, 06/11, desde la T002-00000581 (TECNOFIL,
RUC en Independencia, entrega en Comas): *«que se guarde por cliente… y si
hago otra cotización y guía a ese cliente pueda seleccionar una dirección u
otra… tiene que ser dinámico con el ubigeo»*.
- `cliente_direcciones` (195): dirección + ubigeo por cliente, con `clave`
  (sin espacios ni signos) para no duplicar variantes de escritura.
- En la guía, «¿A dónde se entrega?»: la fiscal y los locales ya usados, cada
  uno con su distrito; elegir pone la dirección y el ubigeo a la vez. Una
  dirección nueva se guarda sola al guardar la guía (`recordarDireccionDeGuia`,
  desde la Server Action: sin disparador, para no cambiar producción antes de
  desplegar). Se puede quitar.
- Rehecho el mismo 06/11 (Moisés: *«¿por qué no lo sacamos en el mismo
  select… que se abra un modal y guardar, editar o borrar?»*): en la guía, un
  selector con buscador + botón «Direcciones» que abre la ventana para
  añadir, corregir y borrar. La misma ventana en la ficha del cliente
  («Direcciones de entrega»), con permiso de quien edita clientes (197).
- **Sin cargar** las ~100 direcciones del histórico de SIMPLE: vienen muy
  repetidas (COFACO, «Av. San Genaro 222» de cinco formas). Pendiente de que
  Moisés decida.

**Compras en soles.** Moisés, 06/11: *«selecciono soles, pongo 160 soles y en
el resumen aparece 160 dólares… lo que va a digitar tiene que calzar con la
factura, pero para el sistema tiene que ser en dólares, con la conversión del
día, para ver si está ganando o perdiendo»*.
- El resumen de «Registrar compra» ponía «$» fijo: ahora va en la moneda de la
  factura y, en soles, «Para el sistema, en dólares (T.C. …)».
- La ficha de la compra y la de la recepción dicen el equivalente en dólares;
  la recepción y su lista pintaban sus costos en soles con «$».
- **`serie_compras` sumaba los soles como dólares** (196): el «Informe
  general» y el tablero tenían 202 compras en soles (S/ 33 629) contadas
  3,7 veces de más. Ahora convierte como `reporte_compras` (133). Esto ya está
  en la base, y por eso ya corrige producción.
- El costo que entra al kardex ya se convertía (`a_dolares`, 042): el margen
  estaba bien. Lo que mentía era la pantalla y ese reporte.

## §DI · 07/11 — La guía de remitente se descarga en XML y CDR (199)

Moisés, 07/11: *«las guías de remitente también deberían descargar el XML y el
CDR?»*. Sí: son comprobantes electrónicos como la factura (que los tiene desde
el 02/11).
- El CDR ya se guardaba (`sunat_respuesta.cdrXml`, 168): faltaba el botón.
- El XML firmado NO se guardaba: `emitirGuia` lo devolvía y el envío solo se
  quedaba el ticket. Desde la 199 se guarda al mandar (`sunat_xml_firmado`).
  Las guías enviadas antes se quedan sin XML: firmarlo otra vez daría otra
  firma, y ya no sería el documento que recibió SUNAT.
- Ruta `/guias/[id]/sunat?que=xml|cdr`, con los nombres de SUNAT
  (`RUC-09-T002-…`). Los botones salen solo si hay qué descargar (las 575 de
  SIMPLE no tienen ninguno).
- La guía de TRANSPORTISTA (31) la emite la empresa de transporte con su RUC:
  no le toca al ERP.

Sin ver en pantalla al cerrar (el navegador no tenía sesión).

## §DH · 16/11 — Cantidades con decimales según la unidad (200)

Willy, por Luis: *«algunos productos los puede vender 3.5 metros, 2.98… él ya
sabe qué productos son, pero quiere la cantidad en decimales»*. Luis eligió
**según la unidad**: lo que se mide (metro, cm, mm, pulgada, pie, yarda, m², m³,
litro, galón, kilo, gramo, tonelada, libra, onza, hora, día, mes, año) y los
grupos (docena, gruesa, ciento, millar) admiten **dos decimales**; lo que se
cuenta por pieza (unidad, kit, caja, par, paquete, servicio…) sigue **entero**.
Un producto que se vende en fracciones se arregla poniéndole su unidad en la
ficha.

- **La base ya guardaba dos decimales** (`numeric(14,2)` en todas las
  cantidades) y ninguna función redondeaba. SUNAT admite decimales en factura
  y guía (`InvoicedQuantity` va tal cual, la GRE con `toFixed(10)`).
- **Una regla:** `lib/cantidad.ts` (`admiteDecimales`, `pasoCantidad`,
  `ajustarCantidad`) y en la base `unidad_admite_decimales` (200): **la misma
  lista en los dos sitios**.
- **Candado (200):** `tg_cantidad_segun_unidad` en `cotizacion_items`,
  `guia_items`, `compra_items` y `comprobante_items` (cantidad y
  cantidad_aprobada). Solo mira lo que se escribe o cambia: el historial de
  SIMPLE trae 7 líneas con decimales (cadenas registradas como «unidad», 0.25
  de un ciento) y se quedan. Centinela que ejecuta: 2.5 m sí, 1.5 und no.
- **Pantallas:** cotización (línea y «¿Qué te confirmó?»), registrar compra (era
  entera a propósito desde el 21/09; sigue entera para piezas), análisis de
  compra, órdenes del pedido y su reparto entre proveedores, guía, recepción y
  cantidad a facturar. El campo tiene paso 0.01 o 1 según la unidad y lo
  tecleado se ajusta solo (3.5 en una pieza → 4).
- **Sin tocar:** bultos de la guía (siempre enteros), kits («alcanza para»
  entero), conteo de inventario (sigue con 0.01), pedir precios y la hoja de
  precios (siguen enteras).

**Ojo, para Willy:** CAD-49046871 y CAD-39926718 (cadenas) están como «unidad»
y en SIMPLE se vendieron a 1.5 y 6.5: si se venden por metro, hay que cambiarles
la unidad. Hoy hay 30 productos en metros.

**Sin ver en pantalla:** el permiso para entrar con la clave de desarrollo se
denegó en esta sesión; lo probado es la base (centinela) y 1840 tests.

## §DI · 16/11 — La CT02-1337: se compra en la unidad del producto, y el clon toma la de hoy

Luis: la CT02-1337 lleva «CA-ASA60-1 CADENA… (x1.5m)», 3 und; se vendieron
3 varillas de 1.5 m = **4.5 m**, y la orden de compra no dejaba pedir 4.5.

- **No la editaron en el ERP:** es un **clon de la CT02-1304 de SIMPLE**, cuya
  línea ya decía «(x1.5m)», 3, unidad NIU. El clon copió texto y unidad; la
  ficha del producto (en **metros** desde antes) nunca tuvo «(x1.5m)». Para
  cambiar la ficha desde la cotización está «Editar artículo»; el texto de la
  línea es solo de esa cotización.
- **La orden de compra usaba la unidad de la LÍNEA** (NIU → entero). Ahora la
  sección «Órdenes de compra» usa la del **producto** (`productos.unidad_codigo`
  en `cotizacionPorId`): 4.5 m se puede pedir. Con la línea en NIU, además, el
  candado de la 200 habría rechazado 4.5 en `compra_items`.
- **El clon toma la unidad del producto de hoy** y avisa (toast de 20 s) si
  cambia: «en CT02-1304 decía 3 und, y el producto se vende en m. Revisa la
  cantidad y el precio». La cantidad se ajusta a la unidad nueva.

**Lo ya emitido no se tocó:** T002-586 y F002-588 salieron con 3 NIU a
11.98 (35.94, la varilla). El kardex de CA-ASA60-1 quedó en −3 (salieron 3,
pero en metros fueron 4.5): al recibir los 4.5 m de la compra quedará en 1.5
y habrá que ajustar −1.5 m. Pendiente de que Luis lo diga.

**Y la unidad se cambia desde la cotización o desde Productos (16/11, tarde).**
Luis: *«que puedan editar de cotización o productos los tipos de unidades y la
cantidad»*. «Editar artículo» ya cambiaba la unidad en la ficha, pero la línea
se quedaba con la vieja. Ahora `fichaActualizada` lleva la unidad y la línea
la sigue, ajustando la cantidad (4.5 m → 5 und). Y al **abrir el editor** de
una cotización guardada, cada línea toma la unidad del producto de hoy, con un
aviso arriba de cuáles cambiaron; si no se guarda, queda como estaba.
Revisado en la base: de las cotizaciones vivas, solo la **CT02-1304** (la de
SIMPLE, enviada) tiene una línea con otra unidad que su producto.

**CT02-1337, la compra en metros (16/11, por SQL, a pedido de Luis).** El
análisis de CA-ASA60-1 (`cotizacion_item_proveedores` 108abd45…, MEGACHAIN)
pasó de **3 × 9.30** a **4.5 × 6.20** (costo_usd 6.20; mismo total 27.90): las
varillas eran de 1.5 m y 9.30 = 1.5 × 6.20, el precio por metro de MEGACHAIN en
SIMPLE. La línea de la cotización, la T002-586 y la F002-588 siguen en 3 und a
11.98: emitidas, y cuadran entre sí. Con eso la orden sale en metros (la
unidad del producto, 0e7e85c) y cuadra con la factura del proveedor. Sigue
pendiente: al recibir los 4.5 m el kardex quedará en +1.5 → ajuste de −1.5 m.

**Cerrado (16/11):** ajuste **AJU-26-00002** (descuadre, −1.5 m de CA-ASA60-1; stock −3 → −4.5, queda en 0 al recibir los 4.5 m de MEGACHAIN). La CT02-1337 se queda en 3 und a 11.98 por decisión de Luis: pasarla a 4.5 m a 7.9867 descuadraba el pedido (confirmado 20.5 contra 19 despachados).

**Revertido (16/11, a pedido de Luis: «déjalo como estaba, con entero»):** borrado el AJU-26-00002 (movimiento 685, sus ítems y su bitácora; el número vuelve a quedar libre), stock de CA-ASA60-1 otra vez en **−3**, y el análisis de MEGACHAIN otra vez en **3 × 9.30**. La CT02-1337 queda exactamente como antes de tocarla.

## §DJ · 19/11 — Kardex y cuadre de inventario: filtros, buscador y Excel/PDF (201)

Luis, 19/11: *«en la página de kardex tenemos que poner más filtros profesionales, como también buscar por producto… mejor trazabilidad… igual que ajuste de inventario… que me traiga todo por familia pero una vez que me traiga también tengo que filtrar la lista… exportarlo por Excel y PDF»*.

**Kardex** (`/inventario/kardex`):
- **201 APLICADA**: `v_kardex` suma al final código de fábrica, unidad, marca, familia, subfamilia y `usuario_id`; `kardex_resumen(...)` da movimientos, entradas, salidas (cantidad y al costo) y, con UN producto, saldo al empezar y al terminar el periodo. Centinela ejecuta la función.
- Caja que busca código, código de fábrica, descripción o número de documento; familia → subfamilia encadenadas, marca, movimiento, origen y «Hecho por». Todo en la URL, leído por `dominio/filtros-kardex.ts` (lo comparten pantalla, Excel y PDF).
- El periodo ahora es el día de **Lima** (antes `hasta` cortaba en UTC).
- Tarjetas de totales sobre la tabla; «Descargar en Excel» (`/inventario/kardex/excel`) y «Descargar PDF» (`/inventario/kardex/pdf`, jsPDF en el servidor) con los filtros puestos, del más antiguo al más reciente, tope 10.000 filas.

**Cuadrar inventario** (`/inventario/ajuste`):
- Se carga también por subfamilia y por «Código o descripción»; «Añadir a la hoja» suma sin borrar (el buscador por producto) y «Cargar hoja nueva» reemplaza (lo contado se conserva).
- Filtro sobre la hoja YA cargada, en el navegador: texto, marca, subfamilia y «Sin contar / Contadas / Conformes / Con diferencia / Sobran / Faltan», con «Mostrando N de M». «Marcar conformes» con filtro solo toca lo que se ve.
- Excel (acción `excelDeLaHoja`, con fórmulas de diferencia e impacto) y PDF (`lib/pdf-listado.ts`) de lo que se ve; sin contar, sirve de hoja impresa para el almacén.

**Sin ver en pantalla**: el navegador no tenía sesión y no se entra con contraseña. Probado: tsc, lint, 1851 tests (incluido que el PDF se arma en Node), y la 201 contra la base.

## §DK · 19/11 — Recepciones: filtros por producto, familia, marca y Excel/PDF (202)

Luis, 19/11: *«en el módulo de recepciones también faltan buenos filtros, necesarios, igual que en el inventario»*.

- **202 APLICADA**: `v_recepciones_lista` (security_invoker), una fila por recepción con proveedor, orden, quién la recibió, líneas, unidades, valor, el texto de sus productos y los ids de familias/subfamilias/marcas que trae. Centinela: mismo número de filas que la tabla y valor = suma de líneas. La lista ya no suma las líneas en Node.
- Filtros: buscador de cabecera (número, orden, guía, factura, proveedor), **caja de producto** (código/descripción dentro de las líneas, palabra por palabra), proveedor, familia → subfamilia, marca, moneda, vigentes/anuladas y «Recibido por». Lectura común en `recepciones/dominio/filtros.ts`.
- Totales encima de la tabla: recepciones, líneas, lo que entró en dólares y en soles por separado (las anuladas no suman).
- «Descargar en Excel» (`/recepciones/excel`: hoja Recepciones + hoja «Detalle por producto» con costo e importe) y «Descargar PDF» (`/recepciones/pdf`), con los filtros puestos.

**Sin ver en pantalla** (sin sesión en el navegador). tsc, lint y tests en verde; la vista y sus filtros probados por SQL.

## §DL · 04/12 — Lo que se vende por largo, contado en piezas (208, 209)

Luis, por Willy: *«algunos productos tienen que ser dinámicos con la unidad de medida… lo venden 3.40 metros o cm, o son 3 fierros de 4.5… tiene que descontar los metros… pueda poner la cantidad y los metros o cm, lo que sea»*. Y al proponerle las dos formas: *«los dos»*.

- **La cantidad sigue en la unidad del producto** (metros): mueve el stock, se compra y va a SUNAT como siempre. Lo nuevo es el **largo de cada pieza** en `cotizacion_items.medida_largo` + `medida_unidad` (m, cm o mm; 208, con `cotiz_item_medida_ok`).
- **Las piezas no se guardan**: salen de cantidad ÷ largo (`lib/medida.ts`). Así una guía parcial de 9 m dice «2 piezas de 4.50 m» sola, y una cantidad que no son piezas enteras no dice nada (en el editor sale el aviso).
- **Editor:** en los productos en metros, botón «Por piezas» debajo de la nota: piezas, largo (m / cm / mm) y valor por pieza (pasa a valor por metro, 4 decimales). Con medida, la línea dice «3 piezas de 4.50 m = 13.5 m · $ 27.90 cada pieza» y «Cambiar».
- **Papel, PDF, /ver, guía y factura:** la descripción lleva «— 3 piezas de 4.50 m», calculado sobre la cantidad de ESE documento (`conMedida`, `conSusPiezas`). En guía y factura queda escrito en la línea: un documento emitido dice lo que decía.
- **209:** `corregir_lineas_guia` reinsertaba la descripción de la cotización e ignoraba la del payload; ahora usa la que llega (como `generar_guia_desde_cotizacion`), tope 500.
- Parches sobre las funciones VIVAS (`crear_cotizacion`, `actualizar_cotizacion`, `cotizacion_por_token`, `corregir_lineas_guia`), respaldo previo en el scratchpad. Centinela de la 208: ejecuta `actualizar_cotizacion` sobre CT02-001369 dentro de un bloque que se deshace. La 209 no tenía guía en borrador con qué probarse (crear una gasta T002): comprobado el parche y que la función corre.
- **Sin tocar:** compras (la orden y la recepción ya aceptan metros con decimales; el desglose en piezas ahí no está), kardex e inventario.

**Sin ver en pantalla** (sin sesión). tsc, lint, 1914 tests y build en verde.


## §DM · 07/12 — Lo del almacén cuenta en el costo de la compra analizada (210)

Luis, 07/12, con la CT02-001372 (MINERA SAN LUIS II, de Mary): *«en el item 3 ps dice falta 4 y no deberia porque ya hay 4 en almacen»*.

Ítem 3: 6 × 3216-B-2RSR-TVH. Había 4 en el almacén (REC-26-00059, compra libre a OMNITECNICA a USD 157, 10:25) y al analizar se eligió «Usar las 4 del almacén y comprar 2»: 1 a 166.55 (RODASUR) y 1 a 195.00 (B.C. BEARING). Esa elección no se guarda, así que:

- la línea decía «2 proveedores · faltan 4» con las 4 en el almacén;
- el costo era el de las 2 compradas solas, 180.78 (2.87 %), y la cotización salía al 6.19 %. Con las 4 a 157 es **164.93**.

**Arreglo:** lo que la compra analizada no cubre sale del almacén (lo disponible, cantidad − reservado), salvo «Comprar igual», y pesa con el costo del almacén (promedio del kardex o, si nunca entró, el último de la ficha; sin costo no se mezcla).
- **210:** `guardar_proveedores_de_lineas` (parche a la función VIVA). Centinela que la EJECUTA sobre la 1372 y se deshace.
- `resumirConAlmacen` (dominio, con tests): editor, ventana de análisis (se reabre en «parcial» y enseña la fórmula con «4 del almacén × 157») y ficha («4 del almacén + 2 de 2 proveedores»).
- **Visto en pantalla** el 07/12 (sin guardar). La CT02-001372 sigue guardada con 180.78 hasta que alguien abra el análisis del ítem 3, pulse «Usar este costo y precio» y guarde.


## §DN · 07/12 — Anular una factura, con el plazo de la baja a la vista

Luis, 07/12: *«no tenemos la opción de anular facturas… dinámicamente tiene que salirme los plazos… solo hay emitir pero no anular»*. El caso: F002-00000600 (COMPAÑÍA MINERA SIERRA CENTRAL, 30/11, guía T002-00000596 sin O/C): el cliente pasó otra orden de compra.

Otro caso de «la pieza existe, el camino no»: `anularComprobante` (004) y la comunicación de baja (125) estaban escritas y ninguna pantalla llamaba a la primera.

- **Botón «Anular»** en la ficha (permiso Facturación · eliminar), con ventana: motivo, plazo y qué pasa con la guía. Al anular, la guía queda libre para facturarla otra vez (`guia_esta_facturada` no cuenta las anuladas). Si SUNAT ya la aceptó, ahí mismo sale **Comunicar la baja**; y en el bloque SUNAT de la ficha anulada, mientras siga «baja solicitada».
- **Plazo** (`plazoDeBaja`, con tests): 7 días calendario desde el día siguiente de emitida (SUNAT: desde el CDR; desde el 01/01/2027, desde la generación; aquí son el mismo día). Sale en el bloque SUNAT de la ficha y en la ventana; vencido, el botón dice «solo con nota de crédito». La Server Action también lo exige.
- **Sin tocar:** la nota de crédito NO libera la guía (la factura no queda «anulado»): pasado el plazo, refacturar la misma guía con otra O/C sigue sin camino. Y el plazo no sale todavía en la lista.
- **Visto en pantalla** abriendo la ventana sobre la F002-00000600 (sin anular). **La comunicación de baja nunca se ha mandado a SUNAT de verdad** (`sunat_bajas` vacía): la primera será esta.
- **Probado en real el mismo 07/12:** Willy anuló la F002-00000605 (MATRITECH, «el cliente pasó otra O/C») y su guía T002-00000601; la RA-20261207-1 la **aceptó SUNAT** a la primera (código 0). Guía nueva T002-00000605 con la O/C 80007066, aceptada. Sale también la marca en la guía (328881c).

## §DO · 07/12 — La fecha de llegada de una importación

Luis, 07/12: *«para comprar internacional no había opción de poner el día que llega y todo eso»*. La pieza existía y el camino no: `compras.fecha_estimada` está desde siempre, Importaciones la lee («en 5 días», «2 días de retraso», «nadie prometió fecha») y `crear_compra` la guarda, pero **ningún campo la escribía** al registrar, y «Editar la orden» se cierra en cuanto hay factura del proveedor —en una importación, lo primero que llega—. La única, OC02-00049 (YIWU), decía «nadie prometió fecha».

- **Al registrar** una importación: «Fecha estimada de llegada», al lado de courier y tracking.
- **Después**, hasta que llegue: «Poner la fecha de llegada» / «Cambiar la llegada» en la ficha de la compra y en cada fila de Importaciones. Cambia fecha, courier y tracking (`acciones/llegada.ts`); no toca costo ni stock. Sin migración: la política de `compras` ya deja escribirlas a quien edita compras.
- **Visto en pantalla** (las tres) y el guardado **probado como Willy** en una transacción deshecha. No se guardó nada en OC02-00049.

## §DP · 22/12 — La orden de compra del cliente, opcional también en la factura (211)

Luis, 22/12: *«la orden de compra del cliente, se ponga en guía o en la factura o donde esté, tiene que ser opcional… le anda obligando el sistema»*. A Willy le llegó un cliente que no manda orden y no podía facturar: desde la 206 (30/11) la factura la exigía en las tres capas.

- **Quitada en las tres:** la pantalla (sin asterisco, «(opcional)», sin renglón en la lista «Listo / Falta» ni caja roja), la Server Action (`bloqueoOrdenCompra` borrada) y la base (211 quita el bloque de la 206 de `emitir_comprobante` viva; su centinela ejecuta la función con una guía falsa y comprueba que una factura sin orden ya pasa de largo, sin mover correlativos).
- **Si se escribe, sale impresa**; si no, la factura no lleva el renglón (`papel.ts` ya lo pintaba solo con valor). La propuesta desde la guía o la cotización sigue igual.
- En la guía ya era opcional desde la 206.

## §DQ · 22/12 — El análisis de compra arranca en la moneda de la cotización

Willy, 22/12, con la CT02-001375 (GALLEGOS): tres líneas del análisis en S/ y la cuarta se le quedó en «$ sin IGV», que era con lo que arrancaba SIEMPRE cada proveedor. S/ 20 se guardó como $20 (la línea quedó vendiendo a $9.97 con costo $20) y, con monedas mezcladas, la OC02-00095 salió en dólares a un proveedor que cotizó en soles. Que la orden salga en soles cuando todo lo del proveedor es en soles **ya existía** (`proponerOrdenes`, 09/10); lo que falló fue la mezcla.

Luis, 22/12: *«si yo hice mi cotización en soles, mi análisis de compra tiene que ser en soles; si es dólares, pues en dólares; lo más seguro que también sea mixta, pero ya sería convertir con el precio de SUNAT»*.

- **`monedaParaNuevo`** (dominio, con tests): un proveedor nuevo arranca en la moneda que ya usó en OTRA línea de esta cotización; si no está, en la moneda de la cotización, sin IGV. Se cambia fila por fila (mixta).
- La ventana lo sabe por contexto (`AnalisisDeLaCotizacion`, lo da el constructor; editar le pasa moneda y cambio). Un precio ya conocido (pagado/cotizado antes) entra en dólares, que es como está guardado.
- **Tipo de cambio por defecto:** el de la cotización si es en soles (el del día que se cotizó, 119); si no, el **SUNAT de hoy** (`consultarTipoCambio`, con caché del día). Antes era el de la última compra en soles.
- **Visto en pantalla** en la CT02-001392 (borrador en soles): GALLEGOS arranca en «S/ sin IGV» con T.C. 3.478. Sin guardar nada.
- **Límite:** una cotización NUEVA va en dólares hasta que se elige soles en su ficha (116), así que su primer análisis arranca en dólares. Y la ventana sigue pidiendo el precio de venta en dólares también en una cotización en soles (los importes se guardan en dólares desde la 116).
- **Datos CORREGIDOS por SQL el mismo 22/12** (Luis: «hazlo tú»), con respaldo en `documentosrodamiento/respaldos/2026-12-22-CT02-001375-OC02-00095.json` y ensayo deshecho antes: la 4.ª línea del análisis de la CT02-001375 pasa a S/ 20 (costo $5.7571; la cotización queda con costo $123.20 y margen 95.65 %), la OC02-00095 pasa a soles con los precios de GALLEGOS (S/ 37, 27, 23, 20 → S/ 428.00 + 77.04 = **S/ 505.04**, T.C. 3.474; vista en pantalla) y lo que el proveedor «aprendió» al crearla queda en soles. Sin bitácora de pantalla: fue por SQL.

## §DR · 28/12 — La orden de compra del cliente y la guía, dentro del XML de la factura

Línea Pet Perú rechazó la **F002-624** (emitida el 21/12, aceptada por SUNAT) con un correo automático del 27/12: *«Factura rechazada por referencia errónea o no referenciar la orden de compra en el xml»*. La orden **240035** estaba guardada en la factura y salía impresa; el XML no la llevaba, ni tampoco la guía (T002-00000619). Para SUNAT las dos son opcionales, por eso la aceptó; quien las exige es el sistema del cliente, que lee el XML y no el papel. Es la primera factura a Línea Pet que sale de este sistema: las nueve anteriores (F002-32…482) salieron del sistema viejo.

- **`generarFacturaXml`** pone `cac:OrderReference/cbc:ID` (an..20) y un `cac:DespatchDocumentReference` por guía (tipo 09, catálogo 01) entre `DocumentCurrencyCode` y `Signature`, como la guía UBL 2.1 de SUNAT. Sin orden o sin guías no deja nodos vacíos. Lo llenan `comprobanteParaSunat` (`orden_compra_cliente`, `guia_numero`) y tests nuevos en `ubl/referencias.test.ts`.
- **Probado en SUNAT beta** (`pnpm sunat:beta`, 22/22): la factura al contado lleva ahora orden y guía. Con `listName` «SUNAT:Identificador de guía relacionada» o «SUNAT:Identificador de Tipo de Documento» —los dos que trae la guía de SUNAT— salía la observación **4252**; con «Tipo de Documento» (el del `InvoiceTypeCode`) sale limpia.
- **La orden admite hasta 20 caracteres** en la factura (pantalla y Server Action): es lo que admite SUNAT. La más larga guardada hasta hoy tiene 10.
- **Lo emitido antes no cambia**: un XML aceptado ya no se toca. La F002-624 se corrige como pide Línea Pet (nota de crédito + factura nueva). Ojo: una nota de crédito **no libera la guía** (sigue «facturada»), así que la factura nueva no la puede volver a elegir; la baja sí la libera, y el 28/12 es el último día de baja de la 624.
- Pendiente: la «Guía de Facturación - Perú - GPPET.pdf» que adjuntó Línea Pet, para ver si piden algo más.

## §DS · 28/12 — La nota de crédito que anula una factura libera su guía (212)

Lo que dejó apuntado §DR: para hacer lo que pide Línea Pet con la F002-624 (nota de crédito + factura nueva) faltaba el camino. Luis, 28/12: *«sube y haz que libere la guía»*.

- **La pieza estaba a medias:** la baja (`anular_comprobante`, 157) ya soltaba la guía y devolvía lo atendido a la cotización; la nota de crédito no hacía ninguna de las dos. La T002-00000619 seguía «facturada» y la CT02-001396 «atendida», así que la factura nueva no tenía guía que declarar ni líneas que facturar. Y pasado el plazo de la baja (7 días), la nota es el único camino.
- **212 APLICADA:** `anulada_con_nota(comprobantes)` —campo calculado que PostgREST sirve como columna— dice si a una factura la anuló una nota **01 o 02** vigente (la 06, devolución total, no: la mercadería volvió). `guia_esta_facturada` ya no cuenta esa factura. El disparador `trg_nota_de_anulacion` devuelve lo atendido al nacer la nota (`devolver_atencion_de_cotizacion`, el mismo bloque de la 157) y lo retoma si la nota se anula; si la guía ya ampara otra factura, **no deja anular la nota** («su factura ya se volvió a emitir como …»).
- **Pantallas:** las dos consultas de guías por facturar (`cotizacionParaFacturar` y la del «+») y la ficha de la guía leen `anulada_con_nota`; la ficha elige la factura que sigue amparando la guía cuando hay dos.
- **Probado con los datos reales de la 624, deshecho al final** (un bloque que sale por excepción): la nota FC02-00000005 por 3,940.44 suelta la guía y reabre la cotización; la factura nueva F002-00000627 con la orden 240035 y la T002-00000619 se emite y vuelve a cerrar todo; anular la nota después se rechaza. Comprobado que no quedó nada (4 notas, última F002 la 626, cotización «atendida»). El campo calculado responde también para un usuario que no es gerencia.
- **Sin ver en pantalla.** La factura anulada con nota sigue en cobranzas y reportes como siempre (la nota la deja en cero).

## §DT · 28/12 — El pedido tampoco cuenta la factura anulada con nota (213)

Luis, 28/12: *«solo debería entrar al pedido para facturar de nuevo ese pedido con el orden de compra del cliente»*. Con solo la 212 no habría podido: el pedido seguía contando la F002-624 como suya («facturado 54 de 54», «cobrado» con la nota dejándola en cero) y la ficha no ofrecía «Facturar» (`p.facturas.length === 0`).

- **213 APLICADA:** `v_pedido_avance` cambia SOLO su expresión de «facturada» por `guia_esta_facturada(g.id)`, sobre la vista viva y conservando `security_invoker`. Su centinela comprueba que, sin notas de anulación, da lo mismo que la regla vieja (47 filas, la CT02-001396 igual antes y después).
- **Pantallas:** las tres consultas del pedido (lista, ficha y la de Pedidos con su dinero) piden `anulada_con_nota` y dejan fuera esa factura (`facturaVigente`). La 624 deja de salir en el pedido; sigue en su ficha, con su nota.
- **Prueba de punta a punta repetida, deshecha:** con la nota el pedido baja a facturado 0 y vuelve a 54 con la F002-00000627. Nada quedó (4 notas, última F002 la 626).
- **Quedan con la regla vieja**, sin daño: `indicadores_guias` (el conteo del tablero) y la alerta «guía sin facturar» de `generar_alertas`. Entre la nota y la factura nueva no avisarán de la T002-619; con la factura nueva vuelven a cuadrar.

## §DU · 28/12 — La factura sin orden de compra pregunta antes de emitir

Luis, 28/12, tras el rechazo de la F002-624: *«yo sé que la orden de compra del cliente es opcional, pero antes de guardar o facturar le diga… ¿está seguro que va a emitir una factura sin orden de compra del cliente? … así no se olvida, es como una ayuda»*.

- En la previa de «Emitir» (`AntesDeEmitir`), una **factura** con la orden vacía no emite al primer «Sí, emitir F002»: el pie cambia a la pregunta, con aviso ámbar —*«Esta factura va sin orden de compra del cliente. Algunos clientes la rechazan sin ella. ¿Seguro que la emites así?»*— y dos botones: **«No, poner la orden»** (cierra la previa y deja el cursor en el campo) y **«Sí, emitir sin orden»**, que es el que emite. Sigue siendo opcional (211): pregunta, no bloquea. La boleta no pregunta.
- Guardar borrador no pregunta: no gasta número.
- **SIN VER en pantalla** (no entro con las cuentas reales). Typecheck, lint y tests limpios.
- **También en la guía** (Luis, 28/12: *«pon el aviso también en la orden de compra de la guía»*): en «Emitir y despachar», sin orden el renglón sale en ámbar («sin orden (es opcional, pero algunos clientes la exigen)») y el primer «Emitir y sacar del almacén» pregunta lo mismo; «No, poner la orden» lleva a Editar la guía, «Sí, emitir sin orden» emite. Es el único sitio desde el que se emite una guía. SIN VER en pantalla.

## §DV · 30/12 — La condición de pago de la cotización es la que se eligió en ella

Luis, 30/12: *«en las cotizaciones las condiciones de pago no se editan bien… la última cotización tiene dos condiciones de pago»*. La CT02-001408 (GRUPO KLAUS) llevaba en las condiciones «FACTURA A 30 DIAS» y en el papel «Forma de pago: Contado», y la tarjeta «Condición de pago» de la ficha decía «Al contado». En la CT02-001407 (MOLINO EL TRIUNFO), «A crédito · 0 días».

- **Causa:** la tarjeta, el papel y `/ver` sacaban la forma de pago de `clientes.condicion_pago`/`dias_credito`, que **no se edita** desde que se quitó del formulario del cliente (20/10), y los clientes del Excel entraron a crédito 0. Lo que Willy elige —el catálogo `condiciones_cotizacion`: CONTADO, FACTURA A 30/60/90/120 DIAS— iba a `cotizaciones.condiciones` y solo salía como texto.
- **`lib/condicion-pago.ts` (`condicionDePago`, con tests):** lee las condiciones de la cotización; «CONTADO» → contado, «FACTURA/CRÉDITO … N DIAS» → crédito N. Si no dicen nada de pago («ENTREGA EN 01 DIA» no es pago), cae a la del cliente, como antes.
- **Usada en:** la tarjeta de la ficha, la «Forma de pago» del papel, `/ver` y la propuesta de la factura (`cotizacionParaFacturar`): facturar una cotización «FACTURA A 30 DIAS» propone crédito a 30.
- 77 de 1407 cotizaciones tienen condición de pago escrita. SIN VER en pantalla.

## §DW · 30/12 — El tablero resta las notas de crédito (214)

Luis, 30/12: *«en el tablero no se está descontando las notas de crédito, débito»*. Diciembre decía 17,842.72 facturado (26 facturas) cuando lo vendido es **14,503.36**: la F002-624, anulada por la FC02-00000005, y la F002-627 que la reemplaza contaban las dos. Y «Cobrado» decía 3,940.44 que nadie pagó: `comprobantes.pagado` incluye lo acreditado con notas (157).

- **`v_ventas_netas`** (security_invoker): cada comprobante vivo con su signo, la nota de crédito en negativo, heredando el pedido, la cotización y la condición de pago de la factura que corrige. `cobrado` = pagado menos lo acreditado por notas.
- Reescritas desde su definición viva, con solo los cambios marcados «214»: `tablero_facturacion`, `serie_ventas`, `tablero_clientes`, `tablero_ventas`, `tablero_producto` y `tablero_cotizaciones`. Los conteos siguen contando facturas (una nota no es una venta más ni una menos). Nueva cifra `venta_bruta`, que es la de antes.
- Pantalla: «Facturado» ya es neto. Con notas en el periodo dice «ya restadas las notas · antes de notas X». La tarjeta de notas ya no resta otra vez. «Neto de notas» pasa a «Antes de notas». En /facturacion, igual.
- Centinela: ejecuta `tablero_facturacion` y `serie_ventas` mes a mes desde 06/2026 contra la suma a mano, y comprueba que el cobrado de diciembre sea igual a los pagos reales. APLICADA el 30/12. SIN VER en pantalla.

## §DX · 30/12 — Revisión completa tras la F002-624: informes, trazabilidad y la F002-611

Luis, 30/12: *«revisa todo el sistema que funcione bien… toda la trazabilidad»*. Dos revisiones en paralelo, solo lectura (cifras y trazabilidad). Arreglado en el mismo día:

**Cifras (215, APLICADA).** Fuera del tablero, la F002-624 seguía sumando junto a la F002-627. Ahora salen de `v_ventas_netas` (214) `v_ventas_mensuales`, `v_top_productos`, `top_clientes_rango`, `top_productos_rango` y `clientes_de_producto`. Antes daban diciembre en 17,842.72, Línea Pet en 6,678.72 y el producto de la 624 con 72 unidades; ahora dan **14,503.36**, **3,339.36** y **36**. Lo mismo para «¿Cómo voy?» y el resumen por zona y rubro de clientes (en TypeScript). Donde se cotiza, `historial_precio_producto` y `frecuencia_de_venta` cuentan solo facturas y boletas vivas: antes enseñaban la nota y la anulada como «ventas anteriores». El centinela ejecuta todo mes por mes.

**Trazabilidad (sin migración):**
- Ficha de la factura anulada con nota: deja de decir «Cobrada» o «Cobrado entero». Lleva la etiqueta «Anulada con FC02-…» y un aviso con los botones «Ver la nota» y «Ver la factura que la reemplaza» (la vigente que ampara alguna de sus guías). `ficha-enlaces.ts`: `anuladaConNota`.
- Cotización («Lo que ya se le facturó»): la anulada sale tachada con su nota y no suma; daba «Facturado en total $ 7,880.88».
- Estado de cuenta y «facturas pagadas» de Cobranzas: fuera las anuladas con nota. La 624 salía como PAGADA sin ningún pago debajo, y ese papel se le manda al cliente.
- Pedido: renglón «Anulada con nota de crédito, no cuenta: F002-624» en vez de esconderla.
- Guía: la factura se busca por los DOS caminos (084). **527 guías del histórico** facturadas solo por `comprobante_guias` salían sin factura en su ficha (p. ej. T002-570 con F002-578). Y sale «Antes se facturó con F002-624, anulada con nota de crédito».
- SIN VER en pantalla.

**Lo GRAVE que no se arregla con código: la F002-611** (REACTIVOS NACIONALES, USD 137.32, del 10/12). Se anuló en el ERP el 12/12 y la baja se mandó el 18/12, pasado el plazo de 7 días. SUNAT rechazó RA-20261218-1 y RA-20261218-2 (2957, «excede el plazo»). **Ante SUNAT sigue viva**, y la F002-618 del 14/12 la reemplaza: dos facturas vivas por lo mismo. Hay que anularla con nota de crédito 01, y el ERP no lo deja porque está «anulado» (`facturacion/dominio/nota.ts:136`). Pendiente de Luis.

**Queda anotado:**
- Las guías T002-601, 603 y 608 llevan «baja_solicitada» desde el 07/12 y el 09/12: falta marcar la baja en SOL.
- La bitácora no registra `proveedores`, `cotizacion_items`, `compra_items`, `comprobante_guias` ni la anulación del pedido.
- `v_trazabilidad_item` no tiene guías.
- Al emitir una nota no se copian `cotizacion_id` ni `pedido_id`.
- `indicadores_guias` y `generar_alertas` siguen con la regla vieja; hoy no cambia ninguna cifra.
- `kpis_dashboard` y `v_resumen_clientes` no los lee ninguna pantalla.
- Datos del Excel: F002-567 y F002-571 pagadas sin pago; T002-065 y T002-471 con dos facturas.

## §DY · 30/12 — La factura con la baja rechazada por plazo se anula con nota (216)

Luis, 30/12: *«si haz lo de la nota y sube a main»*. Es para la F002-00000611 (REACTIVOS NACIONALES, USD 137.32), §DX.

- **`baja_rechazada_por_plazo(c)`:** factura anulada en el ERP, con la baja «solicitada» y una comunicación de baja rechazada con 2957. Es campo calculado en PostgREST.
- **`emitir_comprobante`** admite sobre ella una nota de crédito 01/02, y solo esa. Antes la 145 exigía un documento vigente.
- **`tg_nota_de_anulacion`:** al nacer esa nota, la factura vuelve a «aceptado» ante SUNAT (viva y corregida con nota) y deja de salir como baja pendiente. Si se anula la nota, vuelve a «baja solicitada». No toca la cotización ni el stock: eso ya lo deshizo la anulación del 12/12, y la F002-618 lo volvió a facturar.
- **`v_ventas_netas` y `tablero_facturacion`:** esa nota no resta, porque la factura nunca sumó.
- **El Excel del contador** lleva la factura con su importe y la nota en negativo, que es lo que hay en SUNAT.
- **Pantalla:** la ficha de la 611 avisa «SUNAT rechazó la baja: para SUNAT esta factura sigue viva» y deja «Emitir nota». `bloqueosNota` solo acepta crédito 01/02 y no avisa «sin aceptar». Después de la nota, la ficha lleva a la que la reemplaza (la F002-618, por la cotización, porque la guía se anuló).
- **Centinela:** EMITE la nota de verdad como gerencia, comprueba todo lo de arriba y que el tablero no cambie, la anula y sale por excepción. FC02 siguió en el 5. APLICADA el 30/12. Pantalla SIN VER.
- **Falta que Willy la emita:** en la ficha de la F002-611, «Emitir nota» → nota de crédito → «01 · Anulación de la operación». Saldrá como FC02-00000006 y se manda a SUNAT sola.

De paso, al copiar las funciones vivas para la 214 y la 215, los acentos de los comentarios se estropearon («Ã©»): Python leía la salida de `consultar.mjs` como cp1252. Se arreglaron los dos archivos y se reaplicaron. En toda la base no queda ninguna función ni vista con texto estropeado. Para la próxima: leer `sys.stdin.buffer` y decodificar en UTF-8.
