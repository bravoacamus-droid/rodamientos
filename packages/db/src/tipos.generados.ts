/**
 * ARCHIVO GENERADO — no editar a mano.
 *
 * Se regenera con:  pnpm db:tipos
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      actividad: {
        Row: {
          accion: string
          creado_en: string
          descripcion: string | null
          entidad: string
          entidad_id: string | null
          id: number
          metadata: NonNullable<Json>
          referencia: string | null
          usuario_id: string | null
          usuario_nombre: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          creado_en?: string
          descripcion?: string | null
          entidad: string
          entidad_id?: string | null
          id?: never
          metadata?: NonNullable<Json>
          referencia?: string | null
          usuario_id?: string | null
          usuario_nombre?: string | null
        }
        Update: {
          accion?: string
          creado_en?: string
          descripcion?: string | null
          entidad?: string
          entidad_id?: string | null
          id?: never
          metadata?: NonNullable<Json>
          referencia?: string | null
          usuario_id?: string | null
          usuario_nombre?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "actividad_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agencias_transporte: {
        Row: {
          activo: boolean
          actualizado_en: string
          busqueda: string | null
          contacto: string | null
          creado_en: string
          direccion: string | null
          id: string
          nombre_corto: string | null
          notas: string | null
          numero_documento: string | null
          razon_social: string
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          busqueda?: never
          contacto?: string | null
          creado_en?: string
          direccion?: string | null
          id?: string
          nombre_corto?: string | null
          notas?: string | null
          numero_documento?: string | null
          razon_social: string
          telefono?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          busqueda?: never
          contacto?: string | null
          creado_en?: string
          direccion?: string | null
          id?: string
          nombre_corto?: string | null
          notas?: string | null
          numero_documento?: string | null
          razon_social?: string
          telefono?: string | null
        }
        Relationships: []
      }
      ajuste_items: {
        Row: {
          ajuste_id: string
          cantidad_fisica: number
          cantidad_sistema: number
          costo_unitario: number
          diferencia: number | null
          id: string
          producto_id: string
        }
        ComputedFields: never
        Insert: {
          ajuste_id: string
          cantidad_fisica: number
          cantidad_sistema: number
          costo_unitario?: number
          diferencia?: never
          id?: string
          producto_id: string
        }
        Update: {
          ajuste_id?: string
          cantidad_fisica?: number
          cantidad_sistema?: number
          costo_unitario?: number
          diferencia?: never
          id?: string
          producto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ajuste_items_ajuste_id_fkey"
            columns: ["ajuste_id"]
            isOneToOne: false
            referencedRelation: "ajustes_inventario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajuste_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajuste_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajuste_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      ajustes_inventario: {
        Row: {
          anulado: boolean
          creado_en: string
          fecha: string
          id: string
          motivo: string
          numero: string
          tipo: Database["public"]["Enums"]["tipo_ajuste"]
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          anulado?: boolean
          creado_en?: string
          fecha?: string
          id?: string
          motivo: string
          numero: string
          tipo?: Database["public"]["Enums"]["tipo_ajuste"]
          usuario_id?: string | null
        }
        Update: {
          anulado?: boolean
          creado_en?: string
          fecha?: string
          id?: string
          motivo?: string
          numero?: string
          tipo?: Database["public"]["Enums"]["tipo_ajuste"]
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_inventario_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas: {
        Row: {
          accion_url: string | null
          archivada: boolean
          entidad_id: string | null
          entidad_nombre: string | null
          entidad_tipo: string | null
          generada_en: string
          huella: string
          id: string
          leida: boolean
          mensaje: string
          notificado_en: string | null
          severidad: Database["public"]["Enums"]["severidad_alerta"]
          tipo: string
          titulo: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          accion_url?: string | null
          archivada?: boolean
          entidad_id?: string | null
          entidad_nombre?: string | null
          entidad_tipo?: string | null
          generada_en?: string
          huella: string
          id?: string
          leida?: boolean
          mensaje: string
          notificado_en?: string | null
          severidad?: Database["public"]["Enums"]["severidad_alerta"]
          tipo: string
          titulo: string
          valor?: number | null
        }
        Update: {
          accion_url?: string | null
          archivada?: boolean
          entidad_id?: string | null
          entidad_nombre?: string | null
          entidad_tipo?: string | null
          generada_en?: string
          huella?: string
          id?: string
          leida?: boolean
          mensaje?: string
          notificado_en?: string | null
          severidad?: Database["public"]["Enums"]["severidad_alerta"]
          tipo?: string
          titulo?: string
          valor?: number | null
        }
        Relationships: []
      }
      analisis_importacion: {
        Row: {
          actualizado_en: string
          compra_id: string | null
          costo_envio: number
          creado_en: string
          creado_por: string | null
          desaduanaje_soles: number
          estado: string
          fecha: string
          id: string
          notas: string | null
          numero: string
          peso_declarado: number | null
          proveedor_id: string
          referencia: string | null
          tipo_cambio: number | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          compra_id?: string | null
          costo_envio?: number
          creado_en?: string
          creado_por?: string | null
          desaduanaje_soles?: number
          estado?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero?: string
          peso_declarado?: number | null
          proveedor_id: string
          referencia?: string | null
          tipo_cambio?: number | null
        }
        Update: {
          actualizado_en?: string
          compra_id?: string | null
          costo_envio?: number
          creado_en?: string
          creado_por?: string | null
          desaduanaje_soles?: number
          estado?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero?: string
          peso_declarado?: number | null
          proveedor_id?: string
          referencia?: string | null
          tipo_cambio?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "analisis_importacion_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analisis_importacion_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analisis_importacion_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      analisis_importacion_items: {
        Row: {
          analisis_id: string
          cantidad_pedido: number
          cantidad_ref: number
          cliente: string | null
          codigo: string
          descripcion: string | null
          frecuencia: number | null
          id: string
          marca: string | null
          orden: number
          peso_kg: number
          precio_fob: number
          precio_mercado: number
          producto_id: string | null
          proveedor_mercado: string | null
        }
        ComputedFields: never
        Insert: {
          analisis_id: string
          cantidad_pedido?: number
          cantidad_ref?: number
          cliente?: string | null
          codigo: string
          descripcion?: string | null
          frecuencia?: number | null
          id?: string
          marca?: string | null
          orden?: number
          peso_kg?: number
          precio_fob?: number
          precio_mercado?: number
          producto_id?: string | null
          proveedor_mercado?: string | null
        }
        Update: {
          analisis_id?: string
          cantidad_pedido?: number
          cantidad_ref?: number
          cliente?: string | null
          codigo?: string
          descripcion?: string | null
          frecuencia?: number | null
          id?: string
          marca?: string | null
          orden?: number
          peso_kg?: number
          precio_fob?: number
          precio_mercado?: number
          producto_id?: string | null
          proveedor_mercado?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analisis_importacion_items_analisis_id_fkey"
            columns: ["analisis_id"]
            isOneToOne: false
            referencedRelation: "analisis_importacion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analisis_importacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analisis_importacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analisis_importacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      bloqueos_edicion: {
        Row: {
          entidad: string
          latido_en: string
          registro_id: string
          tomado_en: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          entidad: string
          latido_en?: string
          registro_id: string
          tomado_en?: string
          usuario_id: string
        }
        Update: {
          entidad?: string
          latido_en?: string
          registro_id?: string
          tomado_en?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bloqueos_edicion_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cambios_precio: {
        Row: {
          creado_en: string
          creado_por: string | null
          deshecho_en: string | null
          deshecho_por: string | null
          id: number
          marca_id: string
          porcentaje: number
          productos: number
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          creado_por?: string | null
          deshecho_en?: string | null
          deshecho_por?: string | null
          id?: never
          marca_id: string
          porcentaje: number
          productos: number
        }
        Update: {
          creado_en?: string
          creado_por?: string | null
          deshecho_en?: string | null
          deshecho_por?: string | null
          id?: never
          marca_id?: string
          porcentaje?: number
          productos?: number
        }
        Relationships: [
          {
            foreignKeyName: "cambios_precio_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cambios_precio_deshecho_por_fkey"
            columns: ["deshecho_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cambios_precio_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
        ]
      }
      cambios_precio_items: {
        Row: {
          cambio_id: number
          minimo_antes: number | null
          minimo_despues: number | null
          producto_id: string
          venta_antes: number
          venta_despues: number
        }
        ComputedFields: never
        Insert: {
          cambio_id: number
          minimo_antes?: number | null
          minimo_despues?: number | null
          producto_id: string
          venta_antes: number
          venta_despues: number
        }
        Update: {
          cambio_id?: number
          minimo_antes?: number | null
          minimo_despues?: number | null
          producto_id?: string
          venta_antes?: number
          venta_despues?: number
        }
        Relationships: [
          {
            foreignKeyName: "cambios_precio_items_cambio_id_fkey"
            columns: ["cambio_id"]
            isOneToOne: false
            referencedRelation: "cambios_precio"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cambios_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cambios_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cambios_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      cliente_contactos: {
        Row: {
          activo: boolean
          actualizado_en: string
          area: string | null
          busqueda: string | null
          cargo: string | null
          cliente_id: string
          creado_en: string
          email: string | null
          id: string
          nombre: string
          notas: string | null
          principal: boolean
          subzona_id: string | null
          telefono: string | null
          telefono_fijo: string | null
          whatsapp: string | null
          zona_id: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          area?: string | null
          busqueda?: never
          cargo?: string | null
          cliente_id: string
          creado_en?: string
          email?: string | null
          id?: string
          nombre: string
          notas?: string | null
          principal?: boolean
          subzona_id?: string | null
          telefono?: string | null
          telefono_fijo?: string | null
          whatsapp?: string | null
          zona_id?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          area?: string | null
          busqueda?: never
          cargo?: string | null
          cliente_id?: string
          creado_en?: string
          email?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          principal?: boolean
          subzona_id?: string | null
          telefono?: string | null
          telefono_fijo?: string | null
          whatsapp?: string | null
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cliente_contactos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliente_contactos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliente_contactos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "cliente_contactos_subzona_id_fkey"
            columns: ["subzona_id"]
            isOneToOne: false
            referencedRelation: "subzonas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliente_contactos_zona_id_fkey"
            columns: ["zona_id"]
            isOneToOne: false
            referencedRelation: "zonas"
            referencedColumns: ["id"]
          },
        ]
      }
      cliente_direcciones: {
        Row: {
          clave: string | null
          cliente_id: string
          creado_en: string
          creado_por: string | null
          direccion: string
          id: string
          ubigeo_codigo: string | null
          usado_en: string
        }
        ComputedFields: never
        Insert: {
          clave?: never
          cliente_id: string
          creado_en?: string
          creado_por?: string | null
          direccion: string
          id?: string
          ubigeo_codigo?: string | null
          usado_en?: string
        }
        Update: {
          clave?: never
          cliente_id?: string
          creado_en?: string
          creado_por?: string | null
          direccion?: string
          id?: string
          ubigeo_codigo?: string | null
          usado_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "cliente_direcciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliente_direcciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliente_direcciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
        ]
      }
      clientes: {
        Row: {
          activo: boolean
          actualizado_en: string
          agente_retencion: boolean
          bloqueado: boolean
          busq_documento: string | null
          busq_razon_social: string | null
          busqueda: string | null
          codigo: string
          condicion_pago: Database["public"]["Enums"]["condicion_pago"]
          creado_en: string
          dias_credito: number
          dias_gracia: number
          direccion: string | null
          email: string | null
          id: string
          linea_credito: number
          motivo_bloqueo: string | null
          nombre_comercial: string | null
          notas: string | null
          numero_documento: string | null
          razon_social: string
          referencia_direccion: string | null
          rubro_id: string | null
          sector: string | null
          subzona_id: string | null
          telefono: string | null
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo: string | null
          vendedor_id: string | null
          whatsapp: string | null
          zona_id: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          agente_retencion?: boolean
          bloqueado?: boolean
          busq_documento?: never
          busq_razon_social?: never
          busqueda?: never
          codigo: string
          condicion_pago?: Database["public"]["Enums"]["condicion_pago"]
          creado_en?: string
          dias_credito?: number
          dias_gracia?: number
          direccion?: string | null
          email?: string | null
          id?: string
          linea_credito?: number
          motivo_bloqueo?: string | null
          nombre_comercial?: string | null
          notas?: string | null
          numero_documento?: string | null
          razon_social: string
          referencia_direccion?: string | null
          rubro_id?: string | null
          sector?: string | null
          subzona_id?: string | null
          telefono?: string | null
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo?: string | null
          vendedor_id?: string | null
          whatsapp?: string | null
          zona_id?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          agente_retencion?: boolean
          bloqueado?: boolean
          busq_documento?: never
          busq_razon_social?: never
          busqueda?: never
          codigo?: string
          condicion_pago?: Database["public"]["Enums"]["condicion_pago"]
          creado_en?: string
          dias_credito?: number
          dias_gracia?: number
          direccion?: string | null
          email?: string | null
          id?: string
          linea_credito?: number
          motivo_bloqueo?: string | null
          nombre_comercial?: string | null
          notas?: string | null
          numero_documento?: string | null
          razon_social?: string
          referencia_direccion?: string | null
          rubro_id?: string | null
          sector?: string | null
          subzona_id?: string | null
          telefono?: string | null
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo?: string | null
          vendedor_id?: string | null
          whatsapp?: string | null
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_rubro_id_fkey"
            columns: ["rubro_id"]
            isOneToOne: false
            referencedRelation: "rubros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clientes_subzona_id_fkey"
            columns: ["subzona_id"]
            isOneToOne: false
            referencedRelation: "subzonas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clientes_ubigeo_codigo_fkey"
            columns: ["ubigeo_codigo"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "clientes_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clientes_zona_id_fkey"
            columns: ["zona_id"]
            isOneToOne: false
            referencedRelation: "zonas"
            referencedColumns: ["id"]
          },
        ]
      }
      compra_adjuntos: {
        Row: {
          compra_id: string
          creado_en: string
          id: string
          mime: string | null
          nombre: string
          ruta: string
          subido_por: string | null
          tamano_bytes: number | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          compra_id: string
          creado_en?: string
          id?: string
          mime?: string | null
          nombre: string
          ruta: string
          subido_por?: string | null
          tamano_bytes?: number | null
          tipo?: string
        }
        Update: {
          compra_id?: string
          creado_en?: string
          id?: string
          mime?: string | null
          nombre?: string
          ruta?: string
          subido_por?: string | null
          tamano_bytes?: number | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "compra_adjuntos_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_adjuntos_subido_por_fkey"
            columns: ["subido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      compra_items: {
        Row: {
          cantidad: number
          cantidad_recibida: number
          compra_id: string
          costo_unitario: number
          id: string
          importe: number | null
          orden: number
          peso_kg: number
          producto_id: string
          unidad_codigo: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          cantidad_recibida?: number
          compra_id: string
          costo_unitario?: number
          id?: string
          importe?: never
          orden?: number
          peso_kg?: number
          producto_id: string
          unidad_codigo?: string
        }
        Update: {
          cantidad?: number
          cantidad_recibida?: number
          compra_id?: string
          costo_unitario?: number
          id?: string
          importe?: never
          orden?: number
          peso_kg?: number
          producto_id?: string
          unidad_codigo?: string
        }
        Relationships: [
          {
            foreignKeyName: "compra_items_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      compras: {
        Row: {
          actualizado_en: string
          comprador_id: string | null
          condicion_pago: string | null
          consulta_precio_id: string | null
          cotizacion_id: string | null
          courier: string | null
          creado_en: string
          dias_credito: number | null
          direccion_entrega: string | null
          documento_proveedor: string | null
          entrega: string | null
          estado: Database["public"]["Enums"]["estado_compra"]
          falta_factura: boolean
          fecha: string
          fecha_estimada: string | null
          gastos_importacion: number
          guia_proveedor: string | null
          id: string
          igv: number
          moneda: string
          motivo_anulacion: string | null
          numero: string
          observaciones: string | null
          pedido_id: string | null
          proveedor_id: string
          subtotal: number
          tipo: Database["public"]["Enums"]["tipo_compra"]
          tipo_cambio: number | null
          total: number
          tracking: string | null
          via_importacion: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          comprador_id?: string | null
          condicion_pago?: string | null
          consulta_precio_id?: string | null
          cotizacion_id?: string | null
          courier?: string | null
          creado_en?: string
          dias_credito?: number | null
          direccion_entrega?: string | null
          documento_proveedor?: string | null
          entrega?: string | null
          estado?: Database["public"]["Enums"]["estado_compra"]
          falta_factura?: boolean
          fecha?: string
          fecha_estimada?: string | null
          gastos_importacion?: number
          guia_proveedor?: string | null
          id?: string
          igv?: number
          moneda?: string
          motivo_anulacion?: string | null
          numero: string
          observaciones?: string | null
          pedido_id?: string | null
          proveedor_id: string
          subtotal?: number
          tipo?: Database["public"]["Enums"]["tipo_compra"]
          tipo_cambio?: number | null
          total?: number
          tracking?: string | null
          via_importacion?: string | null
        }
        Update: {
          actualizado_en?: string
          comprador_id?: string | null
          condicion_pago?: string | null
          consulta_precio_id?: string | null
          cotizacion_id?: string | null
          courier?: string | null
          creado_en?: string
          dias_credito?: number | null
          direccion_entrega?: string | null
          documento_proveedor?: string | null
          entrega?: string | null
          estado?: Database["public"]["Enums"]["estado_compra"]
          falta_factura?: boolean
          fecha?: string
          fecha_estimada?: string | null
          gastos_importacion?: number
          guia_proveedor?: string | null
          id?: string
          igv?: number
          moneda?: string
          motivo_anulacion?: string | null
          numero?: string
          observaciones?: string | null
          pedido_id?: string | null
          proveedor_id?: string
          subtotal?: number
          tipo?: Database["public"]["Enums"]["tipo_compra"]
          tipo_cambio?: number | null
          total?: number
          tracking?: string | null
          via_importacion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compras_comprador_id_fkey"
            columns: ["comprador_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_consulta_precio_id_fkey"
            columns: ["consulta_precio_id"]
            isOneToOne: false
            referencedRelation: "consultas_precio"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_consulta_precio_id_fkey"
            columns: ["consulta_precio_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["consulta_id"]
          },
          {
            foreignKeyName: "compras_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "compras_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_avance"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "compras_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "compras_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      comprobante_cuotas: {
        Row: {
          comprobante_id: string
          fecha_vencimiento: string
          id: string
          monto: number
          numero: number
          pagado: number
          saldo: number | null
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          fecha_vencimiento: string
          id?: string
          monto: number
          numero: number
          pagado?: number
          saldo?: never
        }
        Update: {
          comprobante_id?: string
          fecha_vencimiento?: string
          id?: string
          monto?: number
          numero?: number
          pagado?: number
          saldo?: never
        }
        Relationships: [
          {
            foreignKeyName: "comprobante_cuotas_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_cuotas_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_cuotas_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_cuotas_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_cuotas_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
        ]
      }
      comprobante_guias: {
        Row: {
          comprobante_id: string
          guia_id: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          guia_id: string
          orden?: number
        }
        Update: {
          comprobante_id?: string
          guia_id?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "comprobante_guias_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_guias_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_guias_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_guias_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_guias_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_guias_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "guias_remision"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_guias_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["guia_id"]
          },
        ]
      }
      comprobante_items: {
        Row: {
          cantidad: number
          codigo: string
          comprobante_id: string
          costo_unitario: number
          descripcion: string
          descuento_pct: number
          id: string
          igv_item: number
          importe: number | null
          marca: string | null
          orden: number
          producto_id: string | null
          tipo_afectacion: string
          unidad_codigo: string
          valor_unitario: number
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          codigo: string
          comprobante_id: string
          costo_unitario?: number
          descripcion: string
          descuento_pct?: number
          id?: string
          igv_item?: number
          importe?: never
          marca?: string | null
          orden?: number
          producto_id?: string | null
          tipo_afectacion?: string
          unidad_codigo?: string
          valor_unitario?: number
        }
        Update: {
          cantidad?: number
          codigo?: string
          comprobante_id?: string
          costo_unitario?: number
          descripcion?: string
          descuento_pct?: number
          id?: string
          igv_item?: number
          importe?: never
          marca?: string | null
          orden?: number
          producto_id?: string | null
          tipo_afectacion?: string
          unidad_codigo?: string
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      comprobante_retenciones: {
        Row: {
          comprobante_id: string
          mime: string
          nombre: string
          numero_cr: string | null
          ruta: string
          sha256: string
          subido_en: string
          subido_por: string | null
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          mime: string
          nombre: string
          numero_cr?: string | null
          ruta: string
          sha256: string
          subido_en?: string
          subido_por?: string | null
        }
        Update: {
          comprobante_id?: string
          mime?: string
          nombre?: string
          numero_cr?: string | null
          ruta?: string
          sha256?: string
          subido_en?: string
          subido_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comprobante_retenciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: true
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_retenciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: true
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_retenciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: true
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_retenciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: true
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobante_retenciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: true
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_retenciones_subido_por_fkey"
            columns: ["subido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comprobantes: {
        Row: {
          actualizado_en: string
          anulado_en: string | null
          anulado_por: string | null
          cliente_id: string
          condicion_pago: Database["public"]["Enums"]["condicion_pago"]
          correlativo: number
          costo_total: number
          cotizacion_id: string | null
          creado_en: string
          descuento_global: number
          detraccion_aplica: boolean
          detraccion_codigo: string | null
          detraccion_cuenta: string | null
          detraccion_monto: number
          detraccion_porcentaje: number
          dias_credito: number
          estado: Database["public"]["Enums"]["estado_comprobante"]
          estado_sunat: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision: string
          fecha_vencimiento: string | null
          guia_id: string | null
          id: string
          igv: number
          moneda: string
          mostrar_cuenta: boolean
          motivo_anulacion: string | null
          motivo_nota_codigo: string | null
          numero: string | null
          observaciones: string | null
          op_exonerada: number
          op_gravada: number
          op_inafecta: number
          orden_compra_cliente: string | null
          pagado: number
          pedido_id: string | null
          pen_descuento: number | null
          pen_gravada: number | null
          pen_igv: number | null
          pen_retencion: number | null
          pen_total: number | null
          referencia_id: string | null
          retencion_aplica: boolean
          retencion_monto: number
          retencion_porcentaje: number
          saldo: number | null
          serie: string
          sunat_cdr_url: string | null
          sunat_codigo_respuesta: string | null
          sunat_enviado_en: string | null
          sunat_hash_cdr: string | null
          sunat_mensaje: string | null
          sunat_reintentos_auto: number
          sunat_respuesta: Json | null
          sunat_ticket: string | null
          sunat_xml_firmado: string | null
          tipo: Database["public"]["Enums"]["tipo_documento"]
          tipo_cambio: number | null
          total: number
          total_letras: string | null
          vendedor_id: string | null
          anulada_con_nota: boolean | null
          baja_rechazada_por_plazo: boolean | null
        }
        ComputedFields: "anulada_con_nota" | "baja_rechazada_por_plazo"
        Insert: {
          actualizado_en?: string
          anulado_en?: string | null
          anulado_por?: string | null
          cliente_id: string
          condicion_pago?: Database["public"]["Enums"]["condicion_pago"]
          correlativo: number
          costo_total?: number
          cotizacion_id?: string | null
          creado_en?: string
          descuento_global?: number
          detraccion_aplica?: boolean
          detraccion_codigo?: string | null
          detraccion_cuenta?: string | null
          detraccion_monto?: number
          detraccion_porcentaje?: number
          dias_credito?: number
          estado?: Database["public"]["Enums"]["estado_comprobante"]
          estado_sunat?: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision?: string
          fecha_vencimiento?: string | null
          guia_id?: string | null
          id?: string
          igv?: number
          moneda?: string
          mostrar_cuenta?: boolean
          motivo_anulacion?: string | null
          motivo_nota_codigo?: string | null
          numero?: never
          observaciones?: string | null
          op_exonerada?: number
          op_gravada?: number
          op_inafecta?: number
          orden_compra_cliente?: string | null
          pagado?: number
          pedido_id?: string | null
          pen_descuento?: number | null
          pen_gravada?: number | null
          pen_igv?: number | null
          pen_retencion?: number | null
          pen_total?: number | null
          referencia_id?: string | null
          retencion_aplica?: boolean
          retencion_monto?: number
          retencion_porcentaje?: number
          saldo?: never
          serie: string
          sunat_cdr_url?: string | null
          sunat_codigo_respuesta?: string | null
          sunat_enviado_en?: string | null
          sunat_hash_cdr?: string | null
          sunat_mensaje?: string | null
          sunat_reintentos_auto?: number
          sunat_respuesta?: Json | null
          sunat_ticket?: string | null
          sunat_xml_firmado?: string | null
          tipo?: Database["public"]["Enums"]["tipo_documento"]
          tipo_cambio?: number | null
          total?: number
          total_letras?: string | null
          vendedor_id?: string | null
        }
        Update: {
          actualizado_en?: string
          anulado_en?: string | null
          anulado_por?: string | null
          cliente_id?: string
          condicion_pago?: Database["public"]["Enums"]["condicion_pago"]
          correlativo?: number
          costo_total?: number
          cotizacion_id?: string | null
          creado_en?: string
          descuento_global?: number
          detraccion_aplica?: boolean
          detraccion_codigo?: string | null
          detraccion_cuenta?: string | null
          detraccion_monto?: number
          detraccion_porcentaje?: number
          dias_credito?: number
          estado?: Database["public"]["Enums"]["estado_comprobante"]
          estado_sunat?: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision?: string
          fecha_vencimiento?: string | null
          guia_id?: string | null
          id?: string
          igv?: number
          moneda?: string
          mostrar_cuenta?: boolean
          motivo_anulacion?: string | null
          motivo_nota_codigo?: string | null
          numero?: never
          observaciones?: string | null
          op_exonerada?: number
          op_gravada?: number
          op_inafecta?: number
          orden_compra_cliente?: string | null
          pagado?: number
          pedido_id?: string | null
          pen_descuento?: number | null
          pen_gravada?: number | null
          pen_igv?: number | null
          pen_retencion?: number | null
          pen_total?: number | null
          referencia_id?: string | null
          retencion_aplica?: boolean
          retencion_monto?: number
          retencion_porcentaje?: number
          saldo?: never
          serie?: string
          sunat_cdr_url?: string | null
          sunat_codigo_respuesta?: string | null
          sunat_enviado_en?: string | null
          sunat_hash_cdr?: string | null
          sunat_mensaje?: string | null
          sunat_reintentos_auto?: number
          sunat_respuesta?: Json | null
          sunat_ticket?: string | null
          sunat_xml_firmado?: string | null
          tipo?: Database["public"]["Enums"]["tipo_documento"]
          tipo_cambio?: number | null
          total?: number
          total_letras?: string | null
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comp_motivo_nota_fk"
            columns: ["tipo", "motivo_nota_codigo"]
            isOneToOne: false
            referencedRelation: "motivos_nota"
            referencedColumns: ["tipo", "codigo"]
          },
          {
            foreignKeyName: "comprobantes_anulado_por_fkey"
            columns: ["anulado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "comprobantes_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "comprobantes_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "guias_remision"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["guia_id"]
          },
          {
            foreignKeyName: "comprobantes_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_avance"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "comprobantes_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      condiciones_cotizacion: {
        Row: {
          creado_en: string
          creado_por: string | null
          id: string
          orden: number
          texto: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          creado_por?: string | null
          id?: string
          orden?: number
          texto: string
        }
        Update: {
          creado_en?: string
          creado_por?: string | null
          id?: string
          orden?: number
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "condiciones_cotizacion_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conductores: {
        Row: {
          activo: boolean
          actualizado_en: string
          creado_en: string
          id: string
          licencia: string | null
          nombre: string
          notas: string | null
          numero_documento: string | null
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id?: string
          licencia?: string | null
          nombre: string
          notas?: string | null
          numero_documento?: string | null
          telefono?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          id?: string
          licencia?: string | null
          nombre?: string
          notas?: string | null
          numero_documento?: string | null
          telefono?: string | null
        }
        Relationships: []
      }
      config_sunat: {
        Row: {
          actualizado_en: string
          actualizado_por: string | null
          ambiente: string
          certificado_caduca_en: string | null
          certificado_clave_guardada_en: string | null
          certificado_nombre: string | null
          certificado_sujeto: string | null
          clave_sol_guardada_en: string | null
          gre_client_id: string | null
          gre_secreto_guardado_en: string | null
          id: number
          probado_en: string | null
          probado_mensaje: string | null
          probado_ok: boolean | null
          serie_boleta: string
          serie_factura: string
          usuario_sol: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          actualizado_por?: string | null
          ambiente?: string
          certificado_caduca_en?: string | null
          certificado_clave_guardada_en?: string | null
          certificado_nombre?: string | null
          certificado_sujeto?: string | null
          clave_sol_guardada_en?: string | null
          gre_client_id?: string | null
          gre_secreto_guardado_en?: string | null
          id?: number
          probado_en?: string | null
          probado_mensaje?: string | null
          probado_ok?: boolean | null
          serie_boleta?: string
          serie_factura?: string
          usuario_sol?: string | null
        }
        Update: {
          actualizado_en?: string
          actualizado_por?: string | null
          ambiente?: string
          certificado_caduca_en?: string | null
          certificado_clave_guardada_en?: string | null
          certificado_nombre?: string | null
          certificado_sujeto?: string | null
          clave_sol_guardada_en?: string | null
          gre_client_id?: string | null
          gre_secreto_guardado_en?: string | null
          id?: number
          probado_en?: string | null
          probado_mensaje?: string | null
          probado_ok?: boolean | null
          serie_boleta?: string
          serie_factura?: string
          usuario_sol?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "config_sunat_actualizado_por_fkey"
            columns: ["actualizado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      config_sunat_secretos: {
        Row: {
          actualizado_en: string
          certificado_clave_cifrada: string | null
          certificado_pfx_cifrado: string | null
          clave_sol_cifrada: string | null
          gre_client_secret_cifrado: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          certificado_clave_cifrada?: string | null
          certificado_pfx_cifrado?: string | null
          clave_sol_cifrada?: string | null
          gre_client_secret_cifrado?: string | null
          id?: number
        }
        Update: {
          actualizado_en?: string
          certificado_clave_cifrada?: string | null
          certificado_pfx_cifrado?: string | null
          clave_sol_cifrada?: string | null
          gre_client_secret_cifrado?: string | null
          id?: number
        }
        Relationships: []
      }
      consulta_precio_asignaciones: {
        Row: {
          consulta_proveedor_id: string
          item_id: string
        }
        ComputedFields: never
        Insert: {
          consulta_proveedor_id: string
          item_id: string
        }
        Update: {
          consulta_proveedor_id?: string
          item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consulta_precio_asignaciones_consulta_proveedor_id_fkey"
            columns: ["consulta_proveedor_id"]
            isOneToOne: false
            referencedRelation: "consulta_precio_proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_asignaciones_consulta_proveedor_id_fkey"
            columns: ["consulta_proveedor_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["consulta_proveedor_id"]
          },
          {
            foreignKeyName: "consulta_precio_asignaciones_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "consulta_precio_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_asignaciones_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["item_id"]
          },
        ]
      }
      consulta_precio_items: {
        Row: {
          cantidad: number
          consulta_id: string
          id: string
          orden: number
          producto_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          consulta_id: string
          id?: string
          orden?: number
          producto_id: string
        }
        Update: {
          cantidad?: number
          consulta_id?: string
          id?: string
          orden?: number
          producto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consulta_precio_items_consulta_id_fkey"
            columns: ["consulta_id"]
            isOneToOne: false
            referencedRelation: "consultas_precio"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_items_consulta_id_fkey"
            columns: ["consulta_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["consulta_id"]
          },
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      consulta_precio_proveedores: {
        Row: {
          consulta_id: string
          dias_entrega: number | null
          estado: Database["public"]["Enums"]["estado_respuesta_precio"]
          id: string
          incluye_igv: boolean
          moneda: string
          nota: string | null
          proveedor_id: string
          respondido_en: string | null
          tipo_cambio: number | null
          validez_hasta: string | null
        }
        ComputedFields: never
        Insert: {
          consulta_id: string
          dias_entrega?: number | null
          estado?: Database["public"]["Enums"]["estado_respuesta_precio"]
          id?: string
          incluye_igv?: boolean
          moneda?: string
          nota?: string | null
          proveedor_id: string
          respondido_en?: string | null
          tipo_cambio?: number | null
          validez_hasta?: string | null
        }
        Update: {
          consulta_id?: string
          dias_entrega?: number | null
          estado?: Database["public"]["Enums"]["estado_respuesta_precio"]
          id?: string
          incluye_igv?: boolean
          moneda?: string
          nota?: string | null
          proveedor_id?: string
          respondido_en?: string | null
          tipo_cambio?: number | null
          validez_hasta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulta_precio_proveedores_consulta_id_fkey"
            columns: ["consulta_id"]
            isOneToOne: false
            referencedRelation: "consultas_precio"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_proveedores_consulta_id_fkey"
            columns: ["consulta_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["consulta_id"]
          },
          {
            foreignKeyName: "consulta_precio_proveedores_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      consulta_precio_respuestas: {
        Row: {
          cantidad_disponible: number | null
          consulta_proveedor_id: string
          costo_unitario: number | null
          dias_entrega: number | null
          disponible: boolean
          id: string
          item_id: string
          nota: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad_disponible?: number | null
          consulta_proveedor_id: string
          costo_unitario?: number | null
          dias_entrega?: number | null
          disponible?: boolean
          id?: string
          item_id: string
          nota?: string | null
        }
        Update: {
          cantidad_disponible?: number | null
          consulta_proveedor_id?: string
          costo_unitario?: number | null
          dias_entrega?: number | null
          disponible?: boolean
          id?: string
          item_id?: string
          nota?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulta_precio_respuestas_consulta_proveedor_id_fkey"
            columns: ["consulta_proveedor_id"]
            isOneToOne: false
            referencedRelation: "consulta_precio_proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_respuestas_consulta_proveedor_id_fkey"
            columns: ["consulta_proveedor_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["consulta_proveedor_id"]
          },
          {
            foreignKeyName: "consulta_precio_respuestas_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "consulta_precio_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_respuestas_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "v_comparativa_precios"
            referencedColumns: ["item_id"]
          },
        ]
      }
      consultas_cache: {
        Row: {
          clave: string
          creado_en: string
          espacio: string
          expira_en: string | null
          ok: boolean
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          clave: string
          creado_en?: string
          espacio: string
          expira_en?: string | null
          ok: boolean
          payload?: Json | null
        }
        Update: {
          clave?: string
          creado_en?: string
          espacio?: string
          expira_en?: string | null
          ok?: boolean
          payload?: Json | null
        }
        Relationships: []
      }
      consultas_cuota: {
        Row: {
          actualizado: string
          agotado_forzado: boolean
          consumidas: number
          fin_ciclo: string
          inicio_ciclo: string
          limite: number
          periodo: string
          plan: string
          ultimo_umbral_notificado: number
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          agotado_forzado?: boolean
          consumidas?: number
          fin_ciclo: string
          inicio_ciclo: string
          limite: number
          periodo: string
          plan: string
          ultimo_umbral_notificado?: number
        }
        Update: {
          actualizado?: string
          agotado_forzado?: boolean
          consumidas?: number
          fin_ciclo?: string
          inicio_ciclo?: string
          limite?: number
          periodo?: string
          plan?: string
          ultimo_umbral_notificado?: number
        }
        Relationships: []
      }
      consultas_log: {
        Row: {
          creado_en: string
          desde_cache: boolean
          endpoint: string
          id: number
          ms: number | null
          param_hash: string | null
          periodo: string
          prioridad: string
          status_code: number | null
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          desde_cache?: boolean
          endpoint: string
          id?: number
          ms?: number | null
          param_hash?: string | null
          periodo: string
          prioridad: string
          status_code?: number | null
        }
        Update: {
          creado_en?: string
          desde_cache?: boolean
          endpoint?: string
          id?: number
          ms?: number | null
          param_hash?: string | null
          periodo?: string
          prioridad?: string
          status_code?: number | null
        }
        Relationships: []
      }
      consultas_precio: {
        Row: {
          actualizado_en: string
          creado_en: string
          creado_por: string | null
          estado: Database["public"]["Enums"]["estado_consulta_precio"]
          fecha: string
          id: string
          nota: string | null
          numero: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          creado_en?: string
          creado_por?: string | null
          estado?: Database["public"]["Enums"]["estado_consulta_precio"]
          fecha?: string
          id?: string
          nota?: string | null
          numero: string
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          creado_por?: string | null
          estado?: Database["public"]["Enums"]["estado_consulta_precio"]
          fecha?: string
          id?: string
          nota?: string | null
          numero?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultas_precio_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizacion_item_proveedores: {
        Row: {
          cantidad: number
          costo_unitario: number
          costo_usd: number
          cotizacion_item_id: string
          fecha: string
          id: string
          incluye_igv: boolean
          moneda: string
          orden: number
          proveedor_id: string
          tipo_cambio: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          costo_unitario: number
          costo_usd: number
          cotizacion_item_id: string
          fecha?: string
          id?: string
          incluye_igv?: boolean
          moneda?: string
          orden?: number
          proveedor_id: string
          tipo_cambio?: number | null
        }
        Update: {
          cantidad?: number
          costo_unitario?: number
          costo_usd?: number
          cotizacion_item_id?: string
          fecha?: string
          id?: string
          incluye_igv?: boolean
          moneda?: string
          orden?: number
          proveedor_id?: string
          tipo_cambio?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cotizacion_item_proveedores_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "cotizacion_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_item_proveedores_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_comprometido"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "cotizacion_item_proveedores_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["cotizacion_item_id"]
          },
          {
            foreignKeyName: "cotizacion_item_proveedores_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizacion_items: {
        Row: {
          alternativa_de: string | null
          cantidad: number
          cantidad_aprobada: number | null
          cantidad_atendida: number
          codigo: string
          comprar_igual: boolean
          costo_unitario: number
          cotizacion_id: string
          descripcion: string
          descuento_pct: number
          dias_entrega: number | null
          disponibilidad: Database["public"]["Enums"]["disponibilidad_item"]
          entrega: string | null
          id: string
          importe: number | null
          marca: string | null
          medida_largo: number | null
          medida_unidad: string | null
          nota: string | null
          orden: number
          precio_minimo_ref: number
          producto_id: string | null
          unidad_codigo: string
          valor_unitario: number
        }
        ComputedFields: never
        Insert: {
          alternativa_de?: string | null
          cantidad?: number
          cantidad_aprobada?: number | null
          cantidad_atendida?: number
          codigo: string
          comprar_igual?: boolean
          costo_unitario?: number
          cotizacion_id: string
          descripcion: string
          descuento_pct?: number
          dias_entrega?: number | null
          disponibilidad?: Database["public"]["Enums"]["disponibilidad_item"]
          entrega?: string | null
          id?: string
          importe?: never
          marca?: string | null
          medida_largo?: number | null
          medida_unidad?: string | null
          nota?: string | null
          orden?: number
          precio_minimo_ref?: number
          producto_id?: string | null
          unidad_codigo?: string
          valor_unitario?: number
        }
        Update: {
          alternativa_de?: string | null
          cantidad?: number
          cantidad_aprobada?: number | null
          cantidad_atendida?: number
          codigo?: string
          comprar_igual?: boolean
          costo_unitario?: number
          cotizacion_id?: string
          descripcion?: string
          descuento_pct?: number
          dias_entrega?: number | null
          disponibilidad?: Database["public"]["Enums"]["disponibilidad_item"]
          entrega?: string | null
          id?: string
          importe?: never
          marca?: string | null
          medida_largo?: number | null
          medida_unidad?: string | null
          nota?: string | null
          orden?: number
          precio_minimo_ref?: number
          producto_id?: string | null
          unidad_codigo?: string
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "cotizacion_items_alternativa_de_fkey"
            columns: ["alternativa_de"]
            isOneToOne: false
            referencedRelation: "cotizacion_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_alternativa_de_fkey"
            columns: ["alternativa_de"]
            isOneToOne: false
            referencedRelation: "v_comprometido"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "cotizacion_items_alternativa_de_fkey"
            columns: ["alternativa_de"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["cotizacion_item_id"]
          },
          {
            foreignKeyName: "cotizacion_items_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      cotizaciones: {
        Row: {
          actualizado_en: string
          aprobada_en: string | null
          aprobada_por: string | null
          cliente_id: string
          clonada_de: string | null
          condiciones: string | null
          contacto: string | null
          contacto_id: string | null
          correlativo: number
          costo_total: number
          creado_en: string
          descuento_total: number
          enviada_en: string | null
          estado: Database["public"]["Enums"]["estado_cotizacion"]
          fecha: string
          fecha_vencimiento: string | null
          id: string
          igv: number
          margen_pct: number
          moneda: string
          mostrar_descuento: boolean
          mostrar_disponibilidad: boolean
          motivo_rechazo: string | null
          numero: string | null
          observaciones: string | null
          orden_compra_cliente: string | null
          serie: string
          subtotal: number
          tiempo_entrega: string | null
          tipo_cambio: number | null
          token_publico: string
          total: number
          validez_dias: number
          vendedor_id: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          aprobada_en?: string | null
          aprobada_por?: string | null
          cliente_id: string
          clonada_de?: string | null
          condiciones?: string | null
          contacto?: string | null
          contacto_id?: string | null
          correlativo: number
          costo_total?: number
          creado_en?: string
          descuento_total?: number
          enviada_en?: string | null
          estado?: Database["public"]["Enums"]["estado_cotizacion"]
          fecha?: string
          fecha_vencimiento?: never
          id?: string
          igv?: number
          margen_pct?: number
          moneda?: string
          mostrar_descuento?: boolean
          mostrar_disponibilidad?: boolean
          motivo_rechazo?: string | null
          numero?: never
          observaciones?: string | null
          orden_compra_cliente?: string | null
          serie?: string
          subtotal?: number
          tiempo_entrega?: string | null
          tipo_cambio?: number | null
          token_publico?: string
          total?: number
          validez_dias?: number
          vendedor_id?: string | null
        }
        Update: {
          actualizado_en?: string
          aprobada_en?: string | null
          aprobada_por?: string | null
          cliente_id?: string
          clonada_de?: string | null
          condiciones?: string | null
          contacto?: string | null
          contacto_id?: string | null
          correlativo?: number
          costo_total?: number
          creado_en?: string
          descuento_total?: number
          enviada_en?: string | null
          estado?: Database["public"]["Enums"]["estado_cotizacion"]
          fecha?: string
          fecha_vencimiento?: never
          id?: string
          igv?: number
          margen_pct?: number
          moneda?: string
          mostrar_descuento?: boolean
          mostrar_disponibilidad?: boolean
          motivo_rechazo?: string | null
          numero?: never
          observaciones?: string | null
          orden_compra_cliente?: string | null
          serie?: string
          subtotal?: number
          tiempo_entrega?: string | null
          tipo_cambio?: number | null
          token_publico?: string
          total?: number
          validez_dias?: number
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cotizaciones_aprobada_por_fkey"
            columns: ["aprobada_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "cotizaciones_clonada_de_fkey"
            columns: ["clonada_de"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_clonada_de_fkey"
            columns: ["clonada_de"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "cotizaciones_contacto_id_fkey"
            columns: ["contacto_id"]
            isOneToOne: false
            referencedRelation: "cliente_contactos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_vendedor_id_fkey"
            columns: ["vendedor_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cuentas_bancarias: {
        Row: {
          activo: boolean
          actualizado_en: string
          banco: string
          cci: string | null
          creado_en: string
          id: string
          moneda: string
          numero: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          banco: string
          cci?: string | null
          creado_en?: string
          id?: string
          moneda: string
          numero: string
          orden?: number
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          banco?: string
          cci?: string | null
          creado_en?: string
          id?: string
          moneda?: string
          numero?: string
          orden?: number
        }
        Relationships: []
      }
      empresa: {
        Row: {
          actualizado_en: string
          agente_retencion: boolean
          banco: string | null
          cci: string | null
          celular: string | null
          cuenta_corriente: string | null
          cuenta_detraccion: string | null
          detraccion_monto_minimo: number
          detraccion_porcentaje: number
          direccion: string | null
          email: string | null
          email_ventas: string | null
          eslogan: string | null
          id: number
          igv_porcentaje: number
          logo_url: string | null
          meta_venta_mensual: number | null
          moneda: string
          nombre_comercial: string
          razon_social: string
          retencion_porcentaje: number
          ruc: string
          telefono: string | null
          ubigeo_codigo: string | null
          utilidad_minima_pct: number
          utilidad_minima_usd: number
          web: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          agente_retencion?: boolean
          banco?: string | null
          cci?: string | null
          celular?: string | null
          cuenta_corriente?: string | null
          cuenta_detraccion?: string | null
          detraccion_monto_minimo?: number
          detraccion_porcentaje?: number
          direccion?: string | null
          email?: string | null
          email_ventas?: string | null
          eslogan?: string | null
          id?: number
          igv_porcentaje?: number
          logo_url?: string | null
          meta_venta_mensual?: number | null
          moneda?: string
          nombre_comercial: string
          razon_social: string
          retencion_porcentaje?: number
          ruc: string
          telefono?: string | null
          ubigeo_codigo?: string | null
          utilidad_minima_pct?: number
          utilidad_minima_usd?: number
          web?: string | null
        }
        Update: {
          actualizado_en?: string
          agente_retencion?: boolean
          banco?: string | null
          cci?: string | null
          celular?: string | null
          cuenta_corriente?: string | null
          cuenta_detraccion?: string | null
          detraccion_monto_minimo?: number
          detraccion_porcentaje?: number
          direccion?: string | null
          email?: string | null
          email_ventas?: string | null
          eslogan?: string | null
          id?: number
          igv_porcentaje?: number
          logo_url?: string | null
          meta_venta_mensual?: number | null
          moneda?: string
          nombre_comercial?: string
          razon_social?: string
          retencion_porcentaje?: number
          ruc?: string
          telefono?: string | null
          ubigeo_codigo?: string | null
          utilidad_minima_pct?: number
          utilidad_minima_usd?: number
          web?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empresa_ubigeo_fk"
            columns: ["ubigeo_codigo"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
        ]
      }
      facturas_borrador: {
        Row: {
          actualizado_en: string
          cliente_id: string
          cotizacion_id: string
          creado_en: string
          creado_por: string | null
          datos: NonNullable<Json>
          id: string
          moneda: string
          total: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cliente_id: string
          cotizacion_id: string
          creado_en?: string
          creado_por?: string | null
          datos: NonNullable<Json>
          id?: string
          moneda?: string
          total?: number
        }
        Update: {
          actualizado_en?: string
          cliente_id?: string
          cotizacion_id?: string
          creado_en?: string
          creado_por?: string | null
          datos?: NonNullable<Json>
          id?: string
          moneda?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "facturas_borrador_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "facturas_borrador_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "facturas_borrador_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "facturas_borrador_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "facturas_borrador_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "facturas_borrador_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fallos: {
        Row: {
          codigo: string | null
          huella: string
          id: number
          mensaje: string
          origen: string
          primera_vez: string
          revisado: boolean
          ruta: string | null
          ultima_vez: string
          usuario_id: string | null
          usuario_nombre: string | null
          veces: number
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          huella: string
          id?: never
          mensaje: string
          origen: string
          primera_vez?: string
          revisado?: boolean
          ruta?: string | null
          ultima_vez?: string
          usuario_id?: string | null
          usuario_nombre?: string | null
          veces?: number
        }
        Update: {
          codigo?: string | null
          huella?: string
          id?: never
          mensaje?: string
          origen?: string
          primera_vez?: string
          revisado?: boolean
          ruta?: string | null
          ultima_vez?: string
          usuario_id?: string | null
          usuario_nombre?: string | null
          veces?: number
        }
        Relationships: [
          {
            foreignKeyName: "fallos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      familias: {
        Row: {
          activo: boolean
          codigo: string
          descripcion: string | null
          icono: string | null
          id: string
          nombre: string
          nombre_norm: string | null
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          descripcion?: string | null
          icono?: string | null
          id?: string
          nombre: string
          nombre_norm?: never
          orden?: number
        }
        Update: {
          activo?: boolean
          codigo?: string
          descripcion?: string | null
          icono?: string | null
          id?: string
          nombre?: string
          nombre_norm?: never
          orden?: number
        }
        Relationships: []
      }
      gastos_importacion: {
        Row: {
          compra_id: string
          concepto: string
          creado_en: string
          documento: string | null
          fecha: string
          id: string
          monto: number
          reparto: string
        }
        ComputedFields: never
        Insert: {
          compra_id: string
          concepto: string
          creado_en?: string
          documento?: string | null
          fecha?: string
          id?: string
          monto: number
          reparto?: string
        }
        Update: {
          compra_id?: string
          concepto?: string
          creado_en?: string
          documento?: string | null
          fecha?: string
          id?: string
          monto?: number
          reparto?: string
        }
        Relationships: [
          {
            foreignKeyName: "gastos_importacion_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
        ]
      }
      gestiones_cobranza: {
        Row: {
          canal: string
          cliente_id: string
          comprobante_id: string | null
          compromiso_fecha: string | null
          fecha: string
          id: string
          nota: string | null
          resultado: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string
          cliente_id: string
          comprobante_id?: string | null
          compromiso_fecha?: string | null
          fecha?: string
          id?: string
          nota?: string | null
          resultado?: string | null
          usuario_id?: string | null
        }
        Update: {
          canal?: string
          cliente_id?: string
          comprobante_id?: string | null
          compromiso_fecha?: string | null
          fecha?: string
          id?: string
          nota?: string | null
          resultado?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gestiones_cobranza_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gestiones_cobranza_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      guia_items: {
        Row: {
          cantidad: number
          codigo: string
          cotizacion_item_id: string | null
          descripcion: string
          guia_id: string
          id: string
          orden: number
          peso_kg: number
          producto_id: string
          unidad_codigo: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          codigo: string
          cotizacion_item_id?: string | null
          descripcion: string
          guia_id: string
          id?: string
          orden?: number
          peso_kg?: number
          producto_id: string
          unidad_codigo?: string
        }
        Update: {
          cantidad?: number
          codigo?: string
          cotizacion_item_id?: string | null
          descripcion?: string
          guia_id?: string
          id?: string
          orden?: number
          peso_kg?: number
          producto_id?: string
          unidad_codigo?: string
        }
        Relationships: [
          {
            foreignKeyName: "guia_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "cotizacion_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guia_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_comprometido"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "guia_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["cotizacion_item_id"]
          },
          {
            foreignKeyName: "guia_items_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "guias_remision"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guia_items_guia_id_fkey"
            columns: ["guia_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["guia_id"]
          },
          {
            foreignKeyName: "guia_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guia_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guia_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guia_items_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      guias_remision: {
        Row: {
          a_pie: boolean
          actualizado_en: string
          agencia_id: string | null
          anulada_en: string | null
          anulada_por: string | null
          baja_sunat_en: string | null
          baja_sunat_nota: string | null
          baja_sunat_por: string | null
          cliente_id: string
          conductor_documento: string | null
          conductor_id: string | null
          conductor_licencia: string | null
          conductor_nombre: string | null
          conductor_telefono: string | null
          correlativo: number
          cotizacion_id: string | null
          creado_en: string
          creado_por: string | null
          direccion_llegada: string
          direccion_partida: string
          entregado_por: string | null
          estado: Database["public"]["Enums"]["estado_guia"]
          estado_sunat: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision: string
          fecha_traslado: string
          id: string
          modalidad_traslado: string
          motivo_anulacion: string | null
          motivo_codigo: string
          motivo_descripcion: string | null
          numero: string | null
          numero_bultos: number
          observaciones: string | null
          orden_compra_cliente: string | null
          pedido_id: string | null
          peso_bruto_kg: number
          recibido_por: string | null
          serie: string
          sunat_cdr_url: string | null
          sunat_codigo_respuesta: string | null
          sunat_enviado_en: string | null
          sunat_hash_cdr: string | null
          sunat_mensaje: string | null
          sunat_reintentos_auto: number
          sunat_respuesta: Json | null
          sunat_ticket: string | null
          sunat_xml_firmado: string | null
          sunat_xml_url: string | null
          transportista_documento: string | null
          transportista_placa: string | null
          transportista_razon_social: string | null
          ubigeo_llegada: string
          ubigeo_partida: string
          unidad_peso: string
          vehiculo_id: string | null
        }
        ComputedFields: never
        Insert: {
          a_pie?: boolean
          actualizado_en?: string
          agencia_id?: string | null
          anulada_en?: string | null
          anulada_por?: string | null
          baja_sunat_en?: string | null
          baja_sunat_nota?: string | null
          baja_sunat_por?: string | null
          cliente_id: string
          conductor_documento?: string | null
          conductor_id?: string | null
          conductor_licencia?: string | null
          conductor_nombre?: string | null
          conductor_telefono?: string | null
          correlativo: number
          cotizacion_id?: string | null
          creado_en?: string
          creado_por?: string | null
          direccion_llegada: string
          direccion_partida: string
          entregado_por?: string | null
          estado?: Database["public"]["Enums"]["estado_guia"]
          estado_sunat?: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision?: string
          fecha_traslado?: string
          id?: string
          modalidad_traslado?: string
          motivo_anulacion?: string | null
          motivo_codigo?: string
          motivo_descripcion?: string | null
          numero?: never
          numero_bultos?: number
          observaciones?: string | null
          orden_compra_cliente?: string | null
          pedido_id?: string | null
          peso_bruto_kg: number
          recibido_por?: string | null
          serie?: string
          sunat_cdr_url?: string | null
          sunat_codigo_respuesta?: string | null
          sunat_enviado_en?: string | null
          sunat_hash_cdr?: string | null
          sunat_mensaje?: string | null
          sunat_reintentos_auto?: number
          sunat_respuesta?: Json | null
          sunat_ticket?: string | null
          sunat_xml_firmado?: string | null
          sunat_xml_url?: string | null
          transportista_documento?: string | null
          transportista_placa?: string | null
          transportista_razon_social?: string | null
          ubigeo_llegada: string
          ubigeo_partida: string
          unidad_peso?: string
          vehiculo_id?: string | null
        }
        Update: {
          a_pie?: boolean
          actualizado_en?: string
          agencia_id?: string | null
          anulada_en?: string | null
          anulada_por?: string | null
          baja_sunat_en?: string | null
          baja_sunat_nota?: string | null
          baja_sunat_por?: string | null
          cliente_id?: string
          conductor_documento?: string | null
          conductor_id?: string | null
          conductor_licencia?: string | null
          conductor_nombre?: string | null
          conductor_telefono?: string | null
          correlativo?: number
          cotizacion_id?: string | null
          creado_en?: string
          creado_por?: string | null
          direccion_llegada?: string
          direccion_partida?: string
          entregado_por?: string | null
          estado?: Database["public"]["Enums"]["estado_guia"]
          estado_sunat?: Database["public"]["Enums"]["estado_sunat"]
          fecha_emision?: string
          fecha_traslado?: string
          id?: string
          modalidad_traslado?: string
          motivo_anulacion?: string | null
          motivo_codigo?: string
          motivo_descripcion?: string | null
          numero?: never
          numero_bultos?: number
          observaciones?: string | null
          orden_compra_cliente?: string | null
          pedido_id?: string | null
          peso_bruto_kg?: number
          recibido_por?: string | null
          serie?: string
          sunat_cdr_url?: string | null
          sunat_codigo_respuesta?: string | null
          sunat_enviado_en?: string | null
          sunat_hash_cdr?: string | null
          sunat_mensaje?: string | null
          sunat_reintentos_auto?: number
          sunat_respuesta?: Json | null
          sunat_ticket?: string | null
          sunat_xml_firmado?: string | null
          sunat_xml_url?: string | null
          transportista_documento?: string | null
          transportista_placa?: string | null
          transportista_razon_social?: string | null
          ubigeo_llegada?: string
          ubigeo_partida?: string
          unidad_peso?: string
          vehiculo_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guias_remision_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias_transporte"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_anulada_por_fkey"
            columns: ["anulada_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_baja_sunat_por_fkey"
            columns: ["baja_sunat_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "guias_remision_conductor_id_fkey"
            columns: ["conductor_id"]
            isOneToOne: false
            referencedRelation: "conductores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "guias_remision_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_motivo_codigo_fkey"
            columns: ["motivo_codigo"]
            isOneToOne: false
            referencedRelation: "motivos_traslado"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "guias_remision_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_remision_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_avance"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "guias_remision_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "guias_remision_ubigeo_llegada_fkey"
            columns: ["ubigeo_llegada"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "guias_remision_ubigeo_partida_fkey"
            columns: ["ubigeo_partida"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
          {
            foreignKeyName: "guias_remision_vehiculo_id_fkey"
            columns: ["vehiculo_id"]
            isOneToOne: false
            referencedRelation: "vehiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      intentos_login: {
        Row: {
          correo: string
          creado_en: string
          id: number
          ip: string | null
        }
        ComputedFields: never
        Insert: {
          correo: string
          creado_en?: string
          id?: number
          ip?: string | null
        }
        Update: {
          correo?: string
          creado_en?: string
          id?: number
          ip?: string | null
        }
        Relationships: []
      }
      kit_componentes: {
        Row: {
          cantidad: number
          descuento_pct: number
          kit_id: string
          orden: number
          precio_unitario: number | null
          producto_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          descuento_pct?: number
          kit_id: string
          orden?: number
          precio_unitario?: number | null
          producto_id: string
        }
        Update: {
          cantidad?: number
          descuento_pct?: number
          kit_id?: string
          orden?: number
          precio_unitario?: number | null
          producto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kit_componentes_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_componentes_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_componentes_kit_id_fkey"
            columns: ["kit_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_componentes_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_componentes_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kit_componentes_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      marcas: {
        Row: {
          activo: boolean
          creado_en: string
          descripcion: string | null
          id: string
          nombre: string
          nombre_norm: string | null
          orden: number
          pais: string | null
          segmento: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          creado_en?: string
          descripcion?: string | null
          id?: string
          nombre: string
          nombre_norm?: never
          orden?: number
          pais?: string | null
          segmento?: string | null
        }
        Update: {
          activo?: boolean
          creado_en?: string
          descripcion?: string | null
          id?: string
          nombre?: string
          nombre_norm?: never
          orden?: number
          pais?: string | null
          segmento?: string | null
        }
        Relationships: []
      }
      modulos: {
        Row: {
          acciones: string[]
          ayuda: string
          clave: string
          nombre: string
          orden: number
          tablas: string[]
        }
        ComputedFields: never
        Insert: {
          acciones: string[]
          ayuda: string
          clave: string
          nombre: string
          orden: number
          tablas?: string[]
        }
        Update: {
          acciones?: string[]
          ayuda?: string
          clave?: string
          nombre?: string
          orden?: number
          tablas?: string[]
        }
        Relationships: []
      }
      motivos_nota: {
        Row: {
          activo: boolean
          codigo: string
          descripcion: string
          tipo: Database["public"]["Enums"]["tipo_documento"]
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          descripcion: string
          tipo: Database["public"]["Enums"]["tipo_documento"]
        }
        Update: {
          activo?: boolean
          codigo?: string
          descripcion?: string
          tipo?: Database["public"]["Enums"]["tipo_documento"]
        }
        Relationships: []
      }
      motivos_traslado: {
        Row: {
          activo: boolean
          codigo: string
          descripcion: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          descripcion: string
          orden?: number
        }
        Update: {
          activo?: boolean
          codigo?: string
          descripcion?: string
          orden?: number
        }
        Relationships: []
      }
      movimientos_inventario: {
        Row: {
          cantidad: number
          costo_promedio: number
          costo_unitario: number
          creado_en: string
          fecha: string
          id: number
          motivo: string | null
          producto_id: string
          referencia_id: string | null
          referencia_numero: string | null
          referencia_tipo: string | null
          saldo_cantidad: number
          saldo_valorizado: number
          tipo: Database["public"]["Enums"]["tipo_movimiento"]
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          costo_promedio?: number
          costo_unitario?: number
          creado_en?: string
          fecha?: string
          id?: never
          motivo?: string | null
          producto_id: string
          referencia_id?: string | null
          referencia_numero?: string | null
          referencia_tipo?: string | null
          saldo_cantidad: number
          saldo_valorizado: number
          tipo: Database["public"]["Enums"]["tipo_movimiento"]
          usuario_id?: string | null
        }
        Update: {
          cantidad?: number
          costo_promedio?: number
          costo_unitario?: number
          creado_en?: string
          fecha?: string
          id?: never
          motivo?: string | null
          producto_id?: string
          referencia_id?: string | null
          referencia_numero?: string | null
          referencia_tipo?: string | null
          saldo_cantidad?: number
          saldo_valorizado?: number
          tipo?: Database["public"]["Enums"]["tipo_movimiento"]
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_inventario_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_inventario_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_inventario_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_inventario_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos: {
        Row: {
          comprobante_id: string
          creado_en: string
          cuota_id: string | null
          fecha: string
          id: string
          medio: string
          monto: number
          observaciones: string | null
          referencia: string | null
          registrado_por: string | null
          voucher_mime: string | null
          voucher_nombre: string | null
          voucher_ruta: string | null
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          creado_en?: string
          cuota_id?: string | null
          fecha?: string
          id?: string
          medio?: string
          monto: number
          observaciones?: string | null
          referencia?: string | null
          registrado_por?: string | null
          voucher_mime?: string | null
          voucher_nombre?: string | null
          voucher_ruta?: string | null
        }
        Update: {
          comprobante_id?: string
          creado_en?: string
          cuota_id?: string | null
          fecha?: string
          id?: string
          medio?: string
          monto?: number
          observaciones?: string | null
          referencia?: string | null
          registrado_por?: string | null
          voucher_mime?: string | null
          voucher_nombre?: string | null
          voucher_ruta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_cuota_id_fkey"
            columns: ["cuota_id"]
            isOneToOne: false
            referencedRelation: "comprobante_cuotas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pedido_items: {
        Row: {
          cantidad: number
          cotizacion_item_id: string
          pedido_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          cotizacion_item_id: string
          pedido_id: string
        }
        Update: {
          cantidad?: number
          cotizacion_item_id?: string
          pedido_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedido_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "cotizacion_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedido_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_comprometido"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "pedido_items_cotizacion_item_id_fkey"
            columns: ["cotizacion_item_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["cotizacion_item_id"]
          },
          {
            foreignKeyName: "pedido_items_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedido_items_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_avance"
            referencedColumns: ["pedido_id"]
          },
          {
            foreignKeyName: "pedido_items_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "v_pedido_lineas"
            referencedColumns: ["pedido_id"]
          },
        ]
      }
      pedidos: {
        Row: {
          anulado: boolean
          anulado_en: string | null
          anulado_por: string | null
          cliente_id: string
          cotizacion_id: string
          creado_en: string
          creado_por: string | null
          desde_aprobacion: boolean
          fecha: string
          id: string
          lineas_anuladas: Json | null
          motivo_anulacion: string | null
          numero: string
          secuencia: number
        }
        ComputedFields: never
        Insert: {
          anulado?: boolean
          anulado_en?: string | null
          anulado_por?: string | null
          cliente_id: string
          cotizacion_id: string
          creado_en?: string
          creado_por?: string | null
          desde_aprobacion?: boolean
          fecha?: string
          id?: string
          lineas_anuladas?: Json | null
          motivo_anulacion?: string | null
          numero: string
          secuencia: number
        }
        Update: {
          anulado?: boolean
          anulado_en?: string | null
          anulado_por?: string | null
          cliente_id?: string
          cotizacion_id?: string
          creado_en?: string
          creado_por?: string | null
          desde_aprobacion?: boolean
          fecha?: string
          id?: string
          lineas_anuladas?: Json | null
          motivo_anulacion?: string | null
          numero?: string
          secuencia?: number
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_anulado_por_fkey"
            columns: ["anulado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "pedidos_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "pedidos_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          activo: boolean
          actualizado_en: string
          cargo: string | null
          creado_en: string
          debe_cambiar_contrasena: boolean
          email: string | null
          id: string
          nombre: string
          rol: Database["public"]["Enums"]["rol_usuario"]
          telefono: string | null
          usuario: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          cargo?: string | null
          creado_en?: string
          debe_cambiar_contrasena?: boolean
          email?: string | null
          id: string
          nombre: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
          telefono?: string | null
          usuario?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          cargo?: string | null
          creado_en?: string
          debe_cambiar_contrasena?: boolean
          email?: string | null
          id?: string
          nombre?: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
          telefono?: string | null
          usuario?: string | null
        }
        Relationships: []
      }
      permisos: {
        Row: {
          accion: string
          modulo: string
          rol: string
        }
        ComputedFields: never
        Insert: {
          accion: string
          modulo: string
          rol: string
        }
        Update: {
          accion?: string
          modulo?: string
          rol?: string
        }
        Relationships: [
          {
            foreignKeyName: "permisos_modulo_fkey"
            columns: ["modulo"]
            isOneToOne: false
            referencedRelation: "modulos"
            referencedColumns: ["clave"]
          },
          {
            foreignKeyName: "permisos_rol_fkey"
            columns: ["rol"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["clave"]
          },
        ]
      }
      producto_equivalencias: {
        Row: {
          clase: string
          creado_en: string
          creado_por: string | null
          equivalente_id: string
          id: string
          nota: string | null
          producto_id: string
        }
        ComputedFields: never
        Insert: {
          clase?: string
          creado_en?: string
          creado_por?: string | null
          equivalente_id: string
          id?: string
          nota?: string | null
          producto_id: string
        }
        Update: {
          clase?: string
          creado_en?: string
          creado_por?: string | null
          equivalente_id?: string
          id?: string
          nota?: string | null
          producto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "producto_equivalencias_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_equivalente_id_fkey"
            columns: ["equivalente_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_equivalente_id_fkey"
            columns: ["equivalente_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_equivalente_id_fkey"
            columns: ["equivalente_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "producto_equivalencias_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      productos: {
        Row: {
          actualizado_en: string
          archivado: boolean
          archivado_en: string | null
          archivado_por: string | null
          atributos: NonNullable<Json>
          busq_codigo: string | null
          busq_codigo_fab: string | null
          busq_descripcion: string | null
          busqueda: string | null
          codigo: string
          codigo_fabricante: string | null
          codigo_norm: string | null
          costo_promedio: number
          creado_en: string
          creado_por: string | null
          descripcion: string
          designacion_base: string | null
          es_kit: boolean
          familia_id: string
          id: string
          imagen_url: string | null
          marca_id: string
          margen_objetivo_pct: number
          motivo_archivado: string | null
          peso_kg: number
          precio_mercado: number
          precio_minimo: number
          precio_promedio: number
          precio_promedio_actualizado_en: string | null
          precio_venta: number
          proveedor_id: string | null
          stock_maximo: number
          stock_minimo: number
          subfamilia_id: string
          tipo_id: string | null
          ubicacion: string | null
          ultimo_costo: number
          unidad_codigo: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          archivado?: boolean
          archivado_en?: string | null
          archivado_por?: string | null
          atributos?: NonNullable<Json>
          busq_codigo?: never
          busq_codigo_fab?: never
          busq_descripcion?: never
          busqueda?: never
          codigo: string
          codigo_fabricante?: string | null
          codigo_norm?: never
          costo_promedio?: number
          creado_en?: string
          creado_por?: string | null
          descripcion: string
          designacion_base?: never
          es_kit?: boolean
          familia_id: string
          id?: string
          imagen_url?: string | null
          marca_id: string
          margen_objetivo_pct?: number
          motivo_archivado?: string | null
          peso_kg?: number
          precio_mercado?: number
          precio_minimo?: number
          precio_promedio?: number
          precio_promedio_actualizado_en?: string | null
          precio_venta?: number
          proveedor_id?: string | null
          stock_maximo?: number
          stock_minimo?: number
          subfamilia_id: string
          tipo_id?: string | null
          ubicacion?: string | null
          ultimo_costo?: number
          unidad_codigo?: string
        }
        Update: {
          actualizado_en?: string
          archivado?: boolean
          archivado_en?: string | null
          archivado_por?: string | null
          atributos?: NonNullable<Json>
          busq_codigo?: never
          busq_codigo_fab?: never
          busq_descripcion?: never
          busqueda?: never
          codigo?: string
          codigo_fabricante?: string | null
          codigo_norm?: never
          costo_promedio?: number
          creado_en?: string
          creado_por?: string | null
          descripcion?: string
          designacion_base?: never
          es_kit?: boolean
          familia_id?: string
          id?: string
          imagen_url?: string | null
          marca_id?: string
          margen_objetivo_pct?: number
          motivo_archivado?: string | null
          peso_kg?: number
          precio_mercado?: number
          precio_minimo?: number
          precio_promedio?: number
          precio_promedio_actualizado_en?: string | null
          precio_venta?: number
          proveedor_id?: string | null
          stock_maximo?: number
          stock_minimo?: number
          subfamilia_id?: string
          tipo_id?: string | null
          ubicacion?: string | null
          ultimo_costo?: number
          unidad_codigo?: string
        }
        Relationships: [
          {
            foreignKeyName: "productos_archivado_por_fkey"
            columns: ["archivado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_subfamilia_fk"
            columns: ["subfamilia_id", "familia_id"]
            isOneToOne: false
            referencedRelation: "subfamilias"
            referencedColumns: ["id", "familia_id"]
          },
          {
            foreignKeyName: "productos_tipo_fk"
            columns: ["tipo_id", "subfamilia_id"]
            isOneToOne: false
            referencedRelation: "tipos"
            referencedColumns: ["id", "subfamilia_id"]
          },
          {
            foreignKeyName: "productos_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      proveedor_marcas: {
        Row: {
          marca_id: string
          proveedor_id: string
        }
        ComputedFields: never
        Insert: {
          marca_id: string
          proveedor_id: string
        }
        Update: {
          marca_id?: string
          proveedor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proveedor_marcas_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_marcas_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      proveedor_productos: {
        Row: {
          actualizado_en: string
          comprado_veces: number
          creado_en: string
          declarado: boolean
          moneda: string | null
          notas: string | null
          producto_id: string
          proveedor_id: string
          ultima_compra: string | null
          ultimo_costo: number | null
          ultimo_costo_usd: number | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          comprado_veces?: number
          creado_en?: string
          declarado?: boolean
          moneda?: string | null
          notas?: string | null
          producto_id: string
          proveedor_id: string
          ultima_compra?: string | null
          ultimo_costo?: number | null
          ultimo_costo_usd?: number | null
        }
        Update: {
          actualizado_en?: string
          comprado_veces?: number
          creado_en?: string
          declarado?: boolean
          moneda?: string | null
          notas?: string | null
          producto_id?: string
          proveedor_id?: string
          ultima_compra?: string | null
          ultimo_costo?: number | null
          ultimo_costo_usd?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      proveedores: {
        Row: {
          activo: boolean
          actualizado_en: string
          busq_documento: string | null
          busq_razon_social: string | null
          busqueda: string | null
          codigo: string
          contacto: string | null
          creado_en: string
          dias_pago: number
          direccion: string | null
          email: string | null
          id: string
          lead_time_dias: number
          notas: string | null
          numero_documento: string | null
          pais: string
          razon_social: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          busq_documento?: never
          busq_razon_social?: never
          busqueda?: never
          codigo: string
          contacto?: string | null
          creado_en?: string
          dias_pago?: number
          direccion?: string | null
          email?: string | null
          id?: string
          lead_time_dias?: number
          notas?: string | null
          numero_documento?: string | null
          pais?: string
          razon_social: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo?: string | null
          whatsapp?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          busq_documento?: never
          busq_razon_social?: never
          busqueda?: never
          codigo?: string
          contacto?: string | null
          creado_en?: string
          dias_pago?: number
          direccion?: string | null
          email?: string | null
          id?: string
          lead_time_dias?: number
          notas?: string | null
          numero_documento?: string | null
          pais?: string
          razon_social?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento?: Database["public"]["Enums"]["tipo_documento_identidad"]
          ubigeo_codigo?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proveedores_ubigeo_codigo_fkey"
            columns: ["ubigeo_codigo"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
        ]
      }
      recepcion_adjuntos: {
        Row: {
          creado_en: string
          id: string
          mime: string | null
          nombre: string
          recepcion_id: string
          ruta: string
          subido_por: string | null
          tamano_bytes: number | null
          tipo: Database["public"]["Enums"]["tipo_papel_proveedor"]
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          id?: string
          mime?: string | null
          nombre: string
          recepcion_id: string
          ruta: string
          subido_por?: string | null
          tamano_bytes?: number | null
          tipo?: Database["public"]["Enums"]["tipo_papel_proveedor"]
        }
        Update: {
          creado_en?: string
          id?: string
          mime?: string | null
          nombre?: string
          recepcion_id?: string
          ruta?: string
          subido_por?: string | null
          tamano_bytes?: number | null
          tipo?: Database["public"]["Enums"]["tipo_papel_proveedor"]
        }
        Relationships: [
          {
            foreignKeyName: "recepcion_adjuntos_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "recepciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_adjuntos_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "v_precios_compra"
            referencedColumns: ["recepcion_id"]
          },
          {
            foreignKeyName: "recepcion_adjuntos_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "v_recepciones_lista"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_adjuntos_subido_por_fkey"
            columns: ["subido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recepcion_items: {
        Row: {
          cantidad: number
          costo_unitario: number
          id: string
          producto_id: string
          recepcion_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          costo_unitario?: number
          id?: string
          producto_id: string
          recepcion_id: string
        }
        Update: {
          cantidad?: number
          costo_unitario?: number
          id?: string
          producto_id?: string
          recepcion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "recepciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "v_precios_compra"
            referencedColumns: ["recepcion_id"]
          },
          {
            foreignKeyName: "recepcion_items_recepcion_id_fkey"
            columns: ["recepcion_id"]
            isOneToOne: false
            referencedRelation: "v_recepciones_lista"
            referencedColumns: ["id"]
          },
        ]
      }
      recepciones: {
        Row: {
          anulada: boolean
          compra_id: string | null
          creado_en: string
          factura_proveedor: string | null
          fecha: string
          guia_proveedor: string | null
          id: string
          moneda: string
          numero: string
          observaciones: string | null
          proveedor_id: string | null
          recibido_por: string | null
          tipo_cambio: number | null
        }
        ComputedFields: never
        Insert: {
          anulada?: boolean
          compra_id?: string | null
          creado_en?: string
          factura_proveedor?: string | null
          fecha?: string
          guia_proveedor?: string | null
          id?: string
          moneda?: string
          numero: string
          observaciones?: string | null
          proveedor_id?: string | null
          recibido_por?: string | null
          tipo_cambio?: number | null
        }
        Update: {
          anulada?: boolean
          compra_id?: string | null
          creado_en?: string
          factura_proveedor?: string | null
          fecha?: string
          guia_proveedor?: string | null
          id?: string
          moneda?: string
          numero?: string
          observaciones?: string | null
          proveedor_id?: string | null
          recibido_por?: string | null
          tipo_cambio?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "recepciones_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_recibido_por_fkey"
            columns: ["recibido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      respaldos: {
        Row: {
          archivos: number
          bytes_archivos: number
          detalle: string | null
          equipo: string | null
          fecha: string
          filas: number
          id: number
          ok: boolean
          tablas: number
        }
        ComputedFields: never
        Insert: {
          archivos?: number
          bytes_archivos?: number
          detalle?: string | null
          equipo?: string | null
          fecha?: string
          filas?: number
          id?: never
          ok: boolean
          tablas?: number
        }
        Update: {
          archivos?: number
          bytes_archivos?: number
          detalle?: string | null
          equipo?: string | null
          fecha?: string
          filas?: number
          id?: never
          ok?: boolean
          tablas?: number
        }
        Relationships: []
      }
      roles: {
        Row: {
          clave: string
          creado_en: string
          descripcion: string | null
          nombre: string
          nombre_norm: string | null
          sistema: boolean
        }
        ComputedFields: never
        Insert: {
          clave: string
          creado_en?: string
          descripcion?: string | null
          nombre: string
          nombre_norm?: never
          sistema?: boolean
        }
        Update: {
          clave?: string
          creado_en?: string
          descripcion?: string | null
          nombre?: string
          nombre_norm?: never
          sistema?: boolean
        }
        Relationships: []
      }
      rubros: {
        Row: {
          activo: boolean
          creado_en: string
          id: string
          nombre: string
          nombre_norm: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          creado_en?: string
          id?: string
          nombre: string
          nombre_norm?: never
        }
        Update: {
          activo?: boolean
          creado_en?: string
          id?: string
          nombre?: string
          nombre_norm?: never
        }
        Relationships: []
      }
      series_documento: {
        Row: {
          activo: boolean
          correlativo_actual: number
          correlativo_inicial: number
          creado_en: string
          descripcion: string | null
          es_prueba: boolean
          id: string
          longitud: number
          predeterminada: boolean
          serie: string
          tipo: Database["public"]["Enums"]["tipo_documento"]
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          correlativo_actual?: number
          correlativo_inicial?: number
          creado_en?: string
          descripcion?: string | null
          es_prueba?: boolean
          id?: string
          longitud?: number
          predeterminada?: boolean
          serie: string
          tipo: Database["public"]["Enums"]["tipo_documento"]
        }
        Update: {
          activo?: boolean
          correlativo_actual?: number
          correlativo_inicial?: number
          creado_en?: string
          descripcion?: string | null
          es_prueba?: boolean
          id?: string
          longitud?: number
          predeterminada?: boolean
          serie?: string
          tipo?: Database["public"]["Enums"]["tipo_documento"]
        }
        Relationships: []
      }
      stock: {
        Row: {
          actualizado_en: string
          cantidad: number
          costo_promedio: number
          producto_id: string
          reservado: number
          valorizado: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cantidad?: number
          costo_promedio?: number
          producto_id: string
          reservado?: number
          valorizado?: number
        }
        Update: {
          actualizado_en?: string
          cantidad?: number
          costo_promedio?: number
          producto_id?: string
          reservado?: number
          valorizado?: number
        }
        Relationships: [
          {
            foreignKeyName: "stock_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: true
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: true
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: true
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      subfamilias: {
        Row: {
          activo: boolean
          codigo: string
          familia_id: string
          id: string
          nombre: string
          nombre_norm: string | null
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          familia_id: string
          id?: string
          nombre: string
          nombre_norm?: never
          orden?: number
        }
        Update: {
          activo?: boolean
          codigo?: string
          familia_id?: string
          id?: string
          nombre?: string
          nombre_norm?: never
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "subfamilias_familia_id_fkey"
            columns: ["familia_id"]
            isOneToOne: false
            referencedRelation: "familias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subfamilias_familia_id_fkey"
            columns: ["familia_id"]
            isOneToOne: false
            referencedRelation: "v_valorizacion_inventario"
            referencedColumns: ["familia_id"]
          },
        ]
      }
      subzonas: {
        Row: {
          creado_en: string
          id: string
          nombre: string
          nombre_norm: string | null
          zona_id: string | null
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          id?: string
          nombre: string
          nombre_norm?: never
          zona_id?: string | null
        }
        Update: {
          creado_en?: string
          id?: string
          nombre?: string
          nombre_norm?: never
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subzonas_zona_id_fkey"
            columns: ["zona_id"]
            isOneToOne: false
            referencedRelation: "zonas"
            referencedColumns: ["id"]
          },
        ]
      }
      sunat_bajas: {
        Row: {
          actualizado_en: string
          codigo: string | null
          comprobantes: string[]
          correlativo: number
          creado_en: string
          creado_por: string | null
          estado: string
          fecha_comunicacion: string
          fecha_documentos: string
          id: string
          identificador: string
          mensaje: string | null
          ticket: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          codigo?: string | null
          comprobantes: string[]
          correlativo: number
          creado_en?: string
          creado_por?: string | null
          estado?: string
          fecha_comunicacion: string
          fecha_documentos: string
          id?: string
          identificador: string
          mensaje?: string | null
          ticket?: string | null
        }
        Update: {
          actualizado_en?: string
          codigo?: string | null
          comprobantes?: string[]
          correlativo?: number
          creado_en?: string
          creado_por?: string | null
          estado?: string
          fecha_comunicacion?: string
          fecha_documentos?: string
          id?: string
          identificador?: string
          mensaje?: string | null
          ticket?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sunat_bajas_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suscripciones_push: {
        Row: {
          activa: boolean
          agente: string | null
          aparato: string | null
          auth: string
          creada_en: string
          endpoint: string
          id: string
          p256dh: string
          severidad_minima: Database["public"]["Enums"]["severidad_alerta"]
          ultima_vez: string
          ultimo_envio: string | null
          ultimo_error: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          agente?: string | null
          aparato?: string | null
          auth: string
          creada_en?: string
          endpoint: string
          id?: string
          p256dh: string
          severidad_minima?: Database["public"]["Enums"]["severidad_alerta"]
          ultima_vez?: string
          ultimo_envio?: string | null
          ultimo_error?: string | null
          usuario_id: string
        }
        Update: {
          activa?: boolean
          agente?: string | null
          aparato?: string | null
          auth?: string
          creada_en?: string
          endpoint?: string
          id?: string
          p256dh?: string
          severidad_minima?: Database["public"]["Enums"]["severidad_alerta"]
          ultima_vez?: string
          ultimo_envio?: string | null
          ultimo_error?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suscripciones_push_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tipos: {
        Row: {
          activo: boolean
          codigo: string
          familia_id: string
          id: string
          nombre: string
          nombre_norm: string | null
          orden: number
          subfamilia_id: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          familia_id: string
          id?: string
          nombre: string
          nombre_norm?: never
          orden?: number
          subfamilia_id: string
        }
        Update: {
          activo?: boolean
          codigo?: string
          familia_id?: string
          id?: string
          nombre?: string
          nombre_norm?: never
          orden?: number
          subfamilia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tipos_subfamilia_fk"
            columns: ["subfamilia_id", "familia_id"]
            isOneToOne: false
            referencedRelation: "subfamilias"
            referencedColumns: ["id", "familia_id"]
          },
        ]
      }
      tipos_cambio_sunat: {
        Row: {
          compra: number | null
          creado_en: string
          fecha: string
          origen: string
          venta: number
        }
        ComputedFields: never
        Insert: {
          compra?: number | null
          creado_en?: string
          fecha: string
          origen?: string
          venta: number
        }
        Update: {
          compra?: number | null
          creado_en?: string
          fecha?: string
          origen?: string
          venta?: number
        }
        Relationships: []
      }
      ubigeo: {
        Row: {
          busqueda: string | null
          codigo: string
          codigo_sunat: string | null
          departamento: string
          distrito: string
          etiqueta: string | null
          origen: string
          provincia: string
        }
        ComputedFields: never
        Insert: {
          busqueda?: never
          codigo: string
          codigo_sunat?: string | null
          departamento: string
          distrito: string
          etiqueta?: never
          origen?: string
          provincia: string
        }
        Update: {
          busqueda?: never
          codigo?: string
          codigo_sunat?: string | null
          departamento?: string
          distrito?: string
          etiqueta?: never
          origen?: string
          provincia?: string
        }
        Relationships: []
      }
      unidades_medida: {
        Row: {
          abreviatura: string
          activo: boolean
          codigo: string
          etiqueta: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          abreviatura: string
          activo?: boolean
          codigo: string
          etiqueta: string
          orden?: number
        }
        Update: {
          abreviatura?: string
          activo?: boolean
          codigo?: string
          etiqueta?: string
          orden?: number
        }
        Relationships: []
      }
      vehiculos: {
        Row: {
          activo: boolean
          actualizado_en: string
          creado_en: string
          descripcion: string | null
          id: string
          marca: string | null
          notas: string | null
          placa: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          descripcion?: string | null
          id?: string
          marca?: string | null
          notas?: string | null
          placa: string
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          descripcion?: string | null
          id?: string
          marca?: string | null
          notas?: string | null
          placa?: string
        }
        Relationships: []
      }
      zonas: {
        Row: {
          creado_en: string
          id: string
          nombre: string
          nombre_norm: string | null
          ubigeo_codigo: string | null
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          id?: string
          nombre: string
          nombre_norm?: never
          ubigeo_codigo?: string | null
        }
        Update: {
          creado_en?: string
          id?: string
          nombre?: string
          nombre_norm?: never
          ubigeo_codigo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zonas_ubigeo_codigo_fkey"
            columns: ["ubigeo_codigo"]
            isOneToOne: false
            referencedRelation: "ubigeo"
            referencedColumns: ["codigo"]
          },
        ]
      }
    }
    Views: {
      v_aging_cartera: {
        Row: {
          documentos: number | null
          saldo: number | null
          tramo: string | null
          vencido: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_cartera: {
        Row: {
          cliente: string | null
          cliente_id: string | null
          condicion_pago: Database["public"]["Enums"]["condicion_pago"] | null
          detraccion_aplica: boolean | null
          detraccion_monto: number | null
          dias_vencido: number | null
          documento: string | null
          estado: Database["public"]["Enums"]["estado_comprobante"] | null
          fecha_emision: string | null
          fecha_vencimiento: string | null
          id: string | null
          numero: string | null
          orden_compra_cliente: string | null
          pagado: number | null
          retencion_aplica: boolean | null
          retencion_monto: number | null
          saldo: number | null
          tipo: Database["public"]["Enums"]["tipo_documento"] | null
          total: number | null
          tramo_aging: string | null
          vendedor: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
        ]
      }
      v_cartera_por_cliente: {
        Row: {
          cliente: string | null
          cliente_id: string | null
          dias_mas_antiguo: number | null
          documento: string | null
          documentos: number | null
          saldo: number | null
          vencido: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
        ]
      }
      v_comparativa_precios: {
        Row: {
          cantidad: number | null
          cantidad_disponible: number | null
          codigo: string | null
          consulta: string | null
          consulta_estado:
            | Database["public"]["Enums"]["estado_consulta_precio"]
            | null
          consulta_id: string | null
          consulta_proveedor_id: string | null
          costo_unitario: number | null
          costo_usd: number | null
          descripcion: string | null
          dias_entrega: number | null
          disponible: boolean | null
          fecha: string | null
          incluye_igv: boolean | null
          item_id: string | null
          moneda: string | null
          nota: string | null
          preguntado: boolean | null
          producto_id: string | null
          proveedor: string | null
          proveedor_id: string | null
          respuesta_estado:
            | Database["public"]["Enums"]["estado_respuesta_precio"]
            | null
          tipo_cambio: number | null
          validez_hasta: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulta_precio_proveedores_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_comprometido: {
        Row: {
          atendido: number | null
          cliente: string | null
          cliente_id: string | null
          codigo: string | null
          comprometido: number | null
          costo_referencia: number | null
          cotizacion: string | null
          cotizacion_id: string | null
          cotizado: number | null
          descripcion: string | null
          despachado: number | null
          dias_entrega: number | null
          disponibilidad:
            | Database["public"]["Enums"]["disponibilidad_item"]
            | null
          falta: number | null
          fecha: string | null
          item_id: string | null
          marca: string | null
          producto_id: string | null
          stock: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cotizacion_items_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cotizacion_id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
        ]
      }
      v_embudo_comercial: {
        Row: {
          cobrado: number | null
          comprobantes: number | null
          cotizaciones: number | null
          cotizado: number | null
          despachado: number | null
          facturado: number | null
          guias: number | null
          por_cobrar: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_historial_precios: {
        Row: {
          cantidad: number | null
          cliente: string | null
          cliente_id: string | null
          descuento_pct: number | null
          documento: string | null
          estado: string | null
          fecha: string | null
          origen: string | null
          producto_id: string | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_kardex: {
        Row: {
          codigo: string | null
          codigo_fabricante: string | null
          costo_promedio: number | null
          costo_unitario: number | null
          descripcion: string | null
          entrada: number | null
          familia: string | null
          familia_id: string | null
          fecha: string | null
          id: number | null
          marca: string | null
          marca_id: string | null
          moneda: string | null
          motivo: string | null
          precio_unitario: number | null
          producto_id: string | null
          referencia_id: string | null
          referencia_numero: string | null
          referencia_tipo: string | null
          saldo_cantidad: number | null
          saldo_valorizado: number | null
          salida: number | null
          sistema_anterior: boolean | null
          subfamilia: string | null
          subfamilia_id: string | null
          tercero: string | null
          tipo: Database["public"]["Enums"]["tipo_movimiento"] | null
          unidad_codigo: string | null
          usuario: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pedido_avance: {
        Row: {
          compras: number | null
          compras_recibidas: number | null
          confirmado: number | null
          despachado: number | null
          facturado: number | null
          guias_borrador: number | null
          pedido_id: string | null
          ultima_guia: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pedido_lineas: {
        Row: {
          cantidad: number | null
          codigo: string | null
          costo: number | null
          costo_unitario: number | null
          cotizacion_item_id: string | null
          descripcion: string | null
          descuento_pct: number | null
          importe: number | null
          orden: number | null
          pedido_id: string | null
          producto_id: string | null
          unidad_codigo: string | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      v_pedido_pendiente: {
        Row: {
          compras: number | null
          pendiente: number | null
          primera_compra: string | null
          producto_id: string | null
          proxima_llegada: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compra_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      v_precios_compra: {
        Row: {
          cantidad: number | null
          codigo: string | null
          compra_id: string | null
          costo_anterior_usd: number | null
          costo_moneda: number | null
          costo_usd: number | null
          descripcion: string | null
          documento: string | null
          factura_proveedor: string | null
          fecha: string | null
          guia_proveedor: string | null
          moneda: string | null
          producto_id: string | null
          proveedor: string | null
          proveedor_id: string | null
          recepcion_id: string | null
          tipo_cambio: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepcion_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_productos_stock: {
        Row: {
          actualizado_en: string | null
          archivado: boolean | null
          codigo: string | null
          codigo_fabricante: string | null
          codigo_norm: string | null
          costo_promedio: number | null
          creado_en: string | null
          descripcion: string | null
          disponible: number | null
          estado_stock: string | null
          familia: string | null
          familia_id: string | null
          id: string | null
          marca: string | null
          marca_id: string | null
          marca_segmento: string | null
          margen_pct: number | null
          peso_kg: number | null
          precio_mercado: number | null
          precio_minimo: number | null
          precio_promedio: number | null
          precio_venta: number | null
          proveedor: string | null
          proveedor_id: string | null
          reservado: number | null
          stock: number | null
          stock_maximo: number | null
          stock_minimo: number | null
          subfamilia: string | null
          subfamilia_id: string | null
          tipo: string | null
          tipo_id: string | null
          ubicacion: string | null
          ultimo_costo: number | null
          unidad: string | null
          unidad_codigo: string | null
          valorizado: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "productos_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "productos_subfamilia_fk"
            columns: ["subfamilia_id", "familia_id"]
            isOneToOne: false
            referencedRelation: "subfamilias"
            referencedColumns: ["id", "familia_id"]
          },
          {
            foreignKeyName: "productos_tipo_fk"
            columns: ["tipo_id", "subfamilia_id"]
            isOneToOne: false
            referencedRelation: "tipos"
            referencedColumns: ["id", "subfamilia_id"]
          },
          {
            foreignKeyName: "productos_unidad_codigo_fkey"
            columns: ["unidad_codigo"]
            isOneToOne: false
            referencedRelation: "unidades_medida"
            referencedColumns: ["codigo"]
          },
        ]
      }
      v_proveedores_de_producto: {
        Row: {
          comprado_veces: number | null
          declarado: boolean | null
          dias_pago: number | null
          es_habitual: boolean | null
          lead_time_dias: number | null
          moneda: string | null
          notas: string | null
          producto_id: string | null
          proveedor: string | null
          proveedor_activo: boolean | null
          proveedor_codigo: string | null
          proveedor_id: string | null
          ultima_compra: string | null
          ultimo_costo: number | null
          ultimo_costo_usd: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proveedor_productos_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_recepciones_lista: {
        Row: {
          anulada: boolean | null
          compra_id: string | null
          compra_numero: string | null
          creado_en: string | null
          factura_proveedor: string | null
          familia_ids: string[] | null
          fecha: string | null
          guia_proveedor: string | null
          id: string | null
          items: number | null
          marca_ids: string[] | null
          moneda: string | null
          numero: string | null
          observaciones: string | null
          productos_texto: string | null
          proveedor: string | null
          proveedor_id: string | null
          recibido_por: string | null
          recibido_por_nombre: string | null
          subfamilia_ids: string[] | null
          tipo_cambio: number | null
          unidades: number | null
          valorizado: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "recepciones_compra_id_fkey"
            columns: ["compra_id"]
            isOneToOne: false
            referencedRelation: "compras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recepciones_recibido_por_fkey"
            columns: ["recibido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_reposicion: {
        Row: {
          codigo: string | null
          consumo_diario: number | null
          costo_promedio: number | null
          descripcion: string | null
          dias_cobertura: number | null
          estado_stock: string | null
          familia: string | null
          id: string | null
          marca: string | null
          precio_venta: number | null
          stock: number | null
          stock_maximo: number | null
          stock_minimo: number | null
          subfamilia: string | null
          sugerido_comprar: number | null
          valorizado: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_resumen_alertas: {
        Row: {
          altas: number | null
          bajas: number | null
          criticas: number | null
          infos: number | null
          medias: number | null
          sin_leer: number | null
          total: number | null
          ultima: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_resumen_clientes: {
        Row: {
          bloqueado: boolean | null
          codigo: string | null
          dias_credito: number | null
          expuesto: number | null
          id: string | null
          linea_credito: number | null
          linea_disponible: number | null
          numero_documento: string | null
          razon_social: string | null
          ultima_venta: string | null
          uso_linea_pct: number | null
          vencido: number | null
          vendedor: string | null
          ventas_12m: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_resumen_equivalencias: {
        Row: {
          pares: number | null
          productos: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_retenciones: {
        Row: {
          cliente: string | null
          cliente_agente: boolean | null
          cliente_id: string | null
          comprobante_id: string | null
          cr_nombre: string | null
          cr_subido_en: string | null
          documento: string | null
          estado: Database["public"]["Enums"]["estado_comprobante"] | null
          estado_retencion: string | null
          fecha_emision: string | null
          llega_umbral: boolean | null
          numero: string | null
          numero_cr: string | null
          retencion_aplica: boolean | null
          retencion_cobrada: number | null
          retencion_decidida: boolean | null
          retencion_monto: number | null
          retenida_el: string | null
          saldo: number | null
          tipo_cambio_emision: number | null
          total: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
        ]
      }
      v_top_productos: {
        Row: {
          clientes: number | null
          codigo: string | null
          costo: number | null
          descripcion: string | null
          marca: string | null
          margen: number | null
          margen_pct: number | null
          producto_id: string | null
          subfamilia: string | null
          ultima_venta: string | null
          unidades: number | null
          venta: number | null
          venta_con_costo: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_productos_stock"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobante_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "v_reposicion"
            referencedColumns: ["id"]
          },
        ]
      }
      v_trazabilidad_item: {
        Row: {
          cantidad: number | null
          contraparte: string | null
          contraparte_doc: string | null
          contraparte_id: string | null
          dia: string | null
          documento: string | null
          documento_id: string | null
          estado: string | null
          evento: string | null
          fecha: string | null
          importe: number | null
          lado: string | null
          producto_id: string | null
          referencia: string | null
          secuencia: number | null
          unitario: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_trazabilidad_venta: {
        Row: {
          cliente: string | null
          cliente_id: string | null
          comprobante: string | null
          comprobante_id: string | null
          cotizacion: string | null
          cotizacion_id: string | null
          estado_comprobante:
            | Database["public"]["Enums"]["estado_comprobante"]
            | null
          estado_cotizacion:
            | Database["public"]["Enums"]["estado_cotizacion"]
            | null
          estado_guia: Database["public"]["Enums"]["estado_guia"] | null
          estado_sunat: Database["public"]["Enums"]["estado_sunat"] | null
          fecha_cotizacion: string | null
          fecha_emision: string | null
          fecha_traslado: string | null
          guia: string | null
          guia_id: string | null
          orden_compra_cliente: string | null
          peso_bruto_kg: number | null
          saldo: number | null
          total_cotizado: number | null
          total_facturado: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_valorizacion_inventario: {
        Row: {
          familia: string | null
          familia_id: string | null
          margen_potencial: number | null
          skus: number | null
          skus_con_stock: number | null
          subfamilia: string | null
          subfamilia_id: string | null
          unidades: number | null
          valor_costo: number | null
          valor_venta: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ventas_concretadas: {
        Row: {
          cliente_id: string | null
          costo: number | null
          cotizacion_id: string | null
          es_repeticion: boolean | null
          fecha: string | null
          numero: string | null
          origen: string | null
          pedido_id: string | null
          venta: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ventas_lineas: {
        Row: {
          cantidad: number | null
          cliente_id: string | null
          codigo: string | null
          costo: number | null
          cotizacion_id: string | null
          fecha: string | null
          importe: number | null
          origen: string | null
          pedido_id: string | null
          producto_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ventas_mensuales: {
        Row: {
          costo: number | null
          documentos: number | null
          igv: number | null
          margen: number | null
          margen_pct: number | null
          mes: string | null
          total: number | null
          venta_con_costo: number | null
          venta_neta: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ventas_netas: {
        Row: {
          cliente_id: string | null
          cobrado: number | null
          condicion_pago: Database["public"]["Enums"]["condicion_pago"] | null
          costo: number | null
          cotizacion_id: string | null
          fecha_emision: string | null
          id: string | null
          igv: number | null
          pedido_id: string | null
          referencia_id: string | null
          saldo: number | null
          serie: string | null
          signo: number | null
          tipo: Database["public"]["Enums"]["tipo_documento"] | null
          total: number | null
          venta: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_resumen_clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["cliente_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_cartera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_retenciones"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_trazabilidad_venta"
            referencedColumns: ["comprobante_id"]
          },
          {
            foreignKeyName: "comprobantes_referencia_id_fkey"
            columns: ["referencia_id"]
            isOneToOne: false
            referencedRelation: "v_ventas_netas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _clave_de_rol: { Args: { p_nombre: string }; Returns: string }
      _nombre_de_catalogo: {
        Args: { p: string; p_que: string }
        Returns: string
      }
      _nombre_de_producto_catalogo: {
        Args: { p: string; p_que: string }
        Returns: string
      }
      _por_que_no_se_elimina_cotizacion: {
        Args: { p_id: string }
        Returns: string
      }
      _referencia_de: {
        Args: { p_fila: Json; p_tabla: string }
        Returns: string
      }
      _referencia_de_actividad: {
        Args: {
          p_accion: string
          p_entidad: string
          p_entidad_id: string
          p_metadata: Json
        }
        Returns: string
      }
      _solo_gerencia: { Args: Record<PropertyKey, never>; Returns: undefined }
      _tabla_de_todos: { Args: { p_tabla: string }; Returns: boolean }
      _tres_letras: { Args: { n: number }; Returns: string }
      _uuid_o_nulo: { Args: { p: string }; Returns: string }
      a_dolares: {
        Args: { p_moneda: string; p_monto: number; p_tipo_cambio: number }
        Returns: number
      }
      actualizar_cotizacion: { Args: { p_datos: Json }; Returns: Json }
      actualizar_orden_compra: {
        Args: { p_datos: Json; p_id: string }
        Returns: Json
      }
      anotar_clon: {
        Args: { p_id: string; p_origen: string }
        Returns: undefined
      }
      anotar_productos_de_proveedor: {
        Args: {
          p_comprado?: boolean
          p_fecha?: string
          p_items: Json
          p_moneda?: string
          p_notas?: string
          p_proveedor: string
          p_tipo_cambio?: number
        }
        Returns: number
      }
      anotar_respuesta_precio: { Args: { p_datos: Json }; Returns: Json }
      anulada_con_nota: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["comprobantes"]["Row"],
            Database["public"]["Tables"]["comprobantes"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      anular_compra: { Args: { p_id: string; p_motivo: string }; Returns: Json }
      anular_comprobante: {
        Args: { p_id: string; p_motivo: string }
        Returns: Json
      }
      anular_guia: { Args: { p_id: string; p_motivo: string }; Returns: Json }
      anular_pedido: { Args: { p_id: string; p_motivo: string }; Returns: Json }
      aprobar_cotizacion: {
        Args: { p_id: string; p_lineas?: Json; p_tipo_cambio?: number }
        Returns: Json
      }
      asegurar_ubigeo: {
        Args: {
          p_codigo: string
          p_departamento: string
          p_distrito: string
          p_provincia: string
        }
        Returns: string
      }
      avisar_al_celular: { Args: Record<PropertyKey, never>; Returns: string }
      baja_rechazada_por_plazo: {
        Args: {
          c: Omit<
            Database["public"]["Tables"]["comprobantes"]["Row"],
            Database["public"]["Tables"]["comprobantes"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      bloqueo_ajeno: {
        Args: { p_entidad: string; p_registro: string }
        Returns: string
      }
      bloqueo_caducidad: { Args: Record<PropertyKey, never>; Returns: string }
      buscar_clientes: {
        Args: { p_limit?: number; p_q: string }
        Returns: {
          activo: boolean
          bloqueado: boolean
          codigo: string
          condicion_pago: Database["public"]["Enums"]["condicion_pago"]
          contacto: string
          contactos: number
          cotizaciones: number
          dias_credito: number
          email: string
          id: string
          linea_credito: number
          motivo_bloqueo: string
          nombre_comercial: string
          numero_documento: string
          puntaje: number
          razon_social: string
          telefono: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ultima_cotizacion: string
          whatsapp: string
        }[]
      }
      buscar_productos: {
        Args: { p_limit?: number; p_q: string; p_solo_con_stock?: boolean }
        Returns: {
          codigo: string
          codigo_fabricante: string
          costo_promedio: number
          descripcion: string
          es_kit: boolean
          estado_stock: string
          familia: string
          id: string
          marca: string
          precio_mercado: number
          precio_minimo: number
          precio_promedio: number
          precio_venta: number
          relevancia: number
          stock: number
          subfamilia: string
          tipo: string
          ultimo_costo: number
          unidad: string
        }[]
      }
      buscar_proveedores: {
        Args: { p_limit?: number; p_q: string }
        Returns: {
          activo: boolean
          codigo: string
          compras: number
          contacto: string
          dias_pago: number
          direccion: string
          email: string
          id: string
          lead_time_dias: number
          marcas: string[]
          numero_documento: string
          pais: string
          puntaje: number
          razon_social: string
          telefono: string
          tipo: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ultima_compra: string
          whatsapp: string
        }[]
      }
      buscar_ubigeo: {
        Args: { p_limit?: number; p_q: string }
        Returns: {
          codigo: string
          departamento: string
          distrito: string
          etiqueta: string
          provincia: string
          relevancia: number
        }[]
      }
      cambiar_activo_marca: {
        Args: { p_activo: boolean; p_id: string }
        Returns: Json
      }
      cambiar_permiso: {
        Args: {
          p_accion: string
          p_modulo: string
          p_puede: boolean
          p_rol: string
        }
        Returns: Json
      }
      cambiar_precios_por_marca: {
        Args: { p_aplicar?: boolean; p_marca: string; p_porcentaje: number }
        Returns: Json
      }
      cambio_sunat_del_dia: { Args: { p_fecha: string }; Returns: number }
      clientes_de_producto: {
        Args: { p_desde: string; p_hasta: string; p_producto: string }
        Returns: {
          cliente: string
          cliente_id: string
          documentos: number
          ultima_compra: string
          ultimo_precio: number
          unidades: number
          venta: number
        }[]
      }
      clientes_sugeridos: {
        Args: { p_limit?: number }
        Returns: {
          activo: boolean
          bloqueado: boolean
          codigo: string
          condicion_pago: Database["public"]["Enums"]["condicion_pago"]
          contacto: string
          contactos: number
          cotizaciones: number
          dias_credito: number
          email: string
          id: string
          linea_credito: number
          motivo_bloqueo: string
          nombre_comercial: string
          numero_documento: string
          puntaje: number
          razon_social: string
          telefono: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ultima_cotizacion: string
          whatsapp: string
        }[]
      }
      codigo_catalogo: {
        Args: { p_nombre: string; p_tabla: unknown }
        Returns: string
      }
      completar_compra: { Args: { p_datos: Json; p_id: string }; Returns: Json }
      consultas_liberar_cuota: {
        Args: { p_periodo: string }
        Returns: undefined
      }
      consultas_marcar_agotado: {
        Args: { p_periodo: string }
        Returns: undefined
      }
      consultas_reservar_cuota: {
        Args: {
          p_fin_ciclo: string
          p_inicio_ciclo: string
          p_limite: number
          p_periodo: string
          p_plan: string
          p_prioridad: string
          p_reserva_pct: number
        }
        Returns: {
          concedido: boolean
          consumidas: number
          limite: number
          periodo: string
          plan: string
        }[]
      }
      contactos_de_cliente: {
        Args: { p_cliente: string }
        Returns: {
          area: string
          cargo: string
          email: string
          id: string
          nombre: string
          principal: boolean
          telefono: string
          whatsapp: string
        }[]
      }
      corregir_confirmado: {
        Args: { p_id: string; p_lineas: Json }
        Returns: Json
      }
      corregir_lineas_guia: {
        Args: { p_guia: string; p_items: Json }
        Returns: Json
      }
      correo_de_usuario: { Args: { p_usuario: string }; Returns: string }
      cotizacion_por_token: { Args: { p_token: string }; Returns: Json }
      crear_compra: { Args: { p_datos: Json }; Returns: Json }
      crear_consulta_precio: { Args: { p_datos: Json }; Returns: Json }
      crear_cotizacion: { Args: { p_datos: Json }; Returns: Json }
      crear_familia: { Args: { p_nombre: string }; Returns: Json }
      crear_marca: { Args: { p_nombre: string }; Returns: Json }
      crear_pedido: {
        Args: { p_cot: string; p_fecha?: string; p_items: Json }
        Returns: string
      }
      crear_rol: {
        Args: { p_copiar_de?: string; p_descripcion?: string; p_nombre: string }
        Returns: Json
      }
      crear_rubro: { Args: { p_nombre: string }; Returns: Json }
      crear_subfamilia: {
        Args: { p_familia: string; p_nombre: string }
        Returns: Json
      }
      crear_subzona: {
        Args: { p_nombre: string; p_zona?: string }
        Returns: Json
      }
      crear_tipo: {
        Args: { p_nombre: string; p_subfamilia: string }
        Returns: Json
      }
      crear_zona: { Args: { p_nombre: string }; Returns: Json }
      cuantas_alternativas: {
        Args: { p_ids: string[] }
        Returns: {
          con_stock: number
          producto_id: string
          total: number
        }[]
      }
      deshacer_cambio_precios: { Args: { p_cambio: number }; Returns: Json }
      despacho_por_item: {
        Args: { p_cotizacion: string; p_excluir_guia?: string }
        Returns: {
          cotizacion_item_id: string
          despachado: number
        }[]
      }
      detalle_cotizaciones: {
        Args: { p_cliente?: string; p_desde: string; p_hasta: string }
        Returns: {
          alternativa_de_orden: number
          cantidad: number
          cantidad_aprobada: number
          cliente: string
          codigo: string
          descripcion: string
          descuento_pct: number
          documento: string
          entrega: string
          estado: string
          familia: string
          fecha: string
          importe: number
          marca: string
          numero: string
          orden: number
          subfamilia: string
          unidad: string
          valor_unitario: number
          vence: string
          vendedor: string
        }[]
      }
      detalle_ventas: {
        Args: { p_cliente?: string; p_desde: string; p_hasta: string }
        Returns: {
          cantidad: number
          cliente: string
          codigo: string
          condicion: string
          descripcion: string
          descuento_pct: number
          documento: string
          estado: string
          familia: string
          fecha: string
          igv: number
          importe: number
          marca: string
          numero: string
          orden_compra: string
          subfamilia: string
          tipo: string
          unidad: string
          valor_unitario: number
          vendedor: string
        }[]
      }
      devolver_atencion_de_cotizacion: {
        Args: { p_comprobante: string }
        Returns: undefined
      }
      dias_por_defecto: {
        Args: { p_disp: Database["public"]["Enums"]["disponibilidad_item"] }
        Returns: number
      }
      eliminar_cotizacion: { Args: { p_id: string }; Returns: Json }
      eliminar_pedido: { Args: { p_id: string }; Returns: Json }
      eliminar_rol: { Args: { p_clave: string }; Returns: undefined }
      eliminar_rubro: { Args: { p_id: string }; Returns: undefined }
      eliminar_subzona: { Args: { p_id: string }; Returns: undefined }
      eliminar_zona: { Args: { p_id: string }; Returns: undefined }
      emitir_comprobante: { Args: { p_datos: Json }; Returns: Json }
      emitir_guia: { Args: { p_id: string }; Returns: Json }
      enlazar_alternativas: {
        Args: { p_cotizacion: string; p_items: Json }
        Returns: undefined
      }
      es_gerencia: { Args: Record<PropertyKey, never>; Returns: boolean }
      escribe_una_funcion: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      faltas_para_aprobar: {
        Args: { p_ids: string[] }
        Returns: {
          cotizacion_id: string
          sin_analisis: string[]
          sin_registrar: string[]
        }[]
      }
      frecuencia_de_venta: {
        Args: { p_productos: string[] }
        Returns: {
          producto_id: string
          veces: number
        }[]
      }
      generar_alertas: { Args: Record<PropertyKey, never>; Returns: Json }
      generar_guia_desde_cotizacion: { Args: { p_datos: Json }; Returns: Json }
      generar_ordenes_de_compra: { Args: { p_datos: Json }; Returns: Json }
      guardar_analisis: { Args: { p_datos: Json }; Returns: Json }
      guardar_cambio_sunat: {
        Args: { p_compra: number; p_fecha: string; p_venta: number }
        Returns: undefined
      }
      guardar_hoja_precios: { Args: { p_datos: Json }; Returns: Json }
      guardar_proveedores_de_lineas: {
        Args: { p_cotizacion: string; p_items: Json }
        Returns: undefined
      }
      guia_esta_facturada: { Args: { p_guia: string }; Returns: boolean }
      historial_precio_producto: {
        Args: { p_cliente?: string; p_limit?: number; p_producto: string }
        Returns: {
          cantidad: number
          cliente: string
          documento: string
          fecha: string
          mismo_cliente: boolean
          valor_unitario: number
        }[]
      }
      importar_productos: {
        Args: { p_filas: Json; p_simular?: boolean }
        Returns: Json
      }
      indicadores_cobranzas: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      indicadores_cotizaciones: {
        Args: { p_cliente?: string; p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      indicadores_guias: {
        Args: { p_cliente?: string; p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      kardex_resumen: {
        Args: {
          p_desde?: string
          p_familia?: string
          p_hasta?: string
          p_marca?: string
          p_producto?: string
          p_referencia?: string
          p_subfamilia?: string
          p_texto?: string
          p_tipo?: string
          p_usuario?: string
        }
        Returns: {
          anteriores: number
          anteriores_entradas: number
          anteriores_salidas: number
          entradas: number
          movimientos: number
          productos: number
          saldo_final: number
          saldo_inicial: number
          salidas: number
          valor_entradas: number
          valor_salidas: number
        }[]
      }
      kit_suma: {
        Args: { p_kit: string }
        Returns: {
          costo: number
          venta: number
        }[]
      }
      kpis_dashboard: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      llamar_reintentos_sunat: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      login_espera: {
        Args: { p_correo: string; p_ip: string }
        Returns: number
      }
      login_registrar: {
        Args: { p_correo: string; p_exito: boolean; p_ip: string }
        Returns: undefined
      }
      marcar_baja_guia_sunat: {
        Args: { p_id: string; p_nota?: string }
        Returns: Json
      }
      membrete_por_token: { Args: { p_token: string }; Returns: Json }
      mi_rol: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["rol_usuario"]
      }
      mis_permisos: { Args: Record<PropertyKey, never>; Returns: Json }
      normalizar_codigo: { Args: { p_codigo: string }; Returns: string }
      normalizar_texto: { Args: { p_texto: string }; Returns: string }
      numero_a_letras: {
        Args: { p_moneda?: string; p_monto: number }
        Returns: string
      }
      olvidar_producto_de_proveedor: {
        Args: { p_producto: string; p_proveedor: string }
        Returns: boolean
      }
      pendiente_de_recibir: {
        Args: { p_compra: string }
        Returns: {
          codigo: string
          costo_unitario: number
          descripcion: string
          marca: string
          pedido: number
          pendiente: number
          producto_id: string
          recibido: number
          unidad_codigo: string
        }[]
      }
      poner_moneda_cotizacion: {
        Args: { p_id: string; p_moneda: string; p_tipo_cambio?: number }
        Returns: undefined
      }
      poner_orden_compra_cliente: {
        Args: { p_id: string; p_oc: string }
        Returns: undefined
      }
      previa_eliminar_cotizacion: { Args: { p_id: string }; Returns: Json }
      productos_pagina: {
        Args: {
          p_archivados?: boolean
          p_atras?: boolean
          p_cursor?: string
          p_familia?: string
          p_limit?: number
          p_marca?: string
          p_q?: string
          p_subfamilia?: string
          p_tipo?: string
        }
        Returns: {
          archivado: boolean
          codigo: string
          codigo_fabricante: string
          codigo_norm: string
          costo_promedio: number
          descripcion: string
          estado_stock: string
          familia: string
          id: string
          marca: string
          precio_promedio: number
          precio_venta: number
          stock: number
          stock_maximo: number
          stock_minimo: number
          subfamilia: string
          tipo: string
          unidad: string
        }[]
      }
      proveedores_por_id: {
        Args: { p_ids: string[] }
        Returns: {
          activo: boolean
          codigo: string
          compras: number
          contacto: string
          dias_pago: number
          direccion: string
          email: string
          id: string
          lead_time_dias: number
          marcas: string[]
          numero_documento: string
          pais: string
          puntaje: number
          razon_social: string
          telefono: string
          tipo: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ultima_compra: string
          whatsapp: string
        }[]
      }
      proveedores_sugeridos: {
        Args: { p_limit?: number }
        Returns: {
          activo: boolean
          codigo: string
          compras: number
          contacto: string
          dias_pago: number
          direccion: string
          email: string
          id: string
          lead_time_dias: number
          marcas: string[]
          numero_documento: string
          pais: string
          puntaje: number
          razon_social: string
          telefono: string
          tipo: Database["public"]["Enums"]["tipo_compra"]
          tipo_documento: Database["public"]["Enums"]["tipo_documento_identidad"]
          ultima_compra: string
          whatsapp: string
        }[]
      }
      puede: { Args: { p_accion: string; p_modulo: string }; Returns: boolean }
      puede_eliminar: { Args: { p_tabla: string }; Returns: boolean }
      puede_escribir: { Args: { p_tabla: string }; Returns: boolean }
      recalcular_precios_promedio: {
        Args: { p_meses?: number; p_productos?: Json }
        Returns: number
      }
      recalcular_saldo_comprobante: {
        Args: { p_id: string }
        Returns: undefined
      }
      recepcionar_mercaderia: { Args: { p_datos: Json }; Returns: Json }
      refrescar_alertas: { Args: Record<PropertyKey, never>; Returns: Json }
      registrar_ajuste_inventario: { Args: { p_datos: Json }; Returns: Json }
      registrar_atencion_de_cotizacion: {
        Args: { p_comprobante: string; p_cotizacion: string }
        Returns: undefined
      }
      registrar_fallo: {
        Args: {
          p_codigo?: string
          p_mensaje: string
          p_origen: string
          p_ruta?: string
        }
        Returns: undefined
      }
      registrar_movimiento: {
        Args: {
          p_cantidad: number
          p_costo?: number
          p_motivo?: string
          p_producto: string
          p_referencia_id?: string
          p_referencia_numero?: string
          p_referencia_tipo?: string
          p_tipo: Database["public"]["Enums"]["tipo_movimiento"]
          p_usuario?: string
        }
        Returns: number
      }
      registrar_movimientos: {
        Args: { p_movimientos: Json; p_usuario?: string }
        Returns: Json
      }
      registrar_pagos: { Args: { p_pagos: Json }; Returns: Json }
      registrar_suscripcion_push: {
        Args: {
          p_agente: string
          p_aparato: string
          p_auth: string
          p_endpoint: string
          p_p256dh: string
        }
        Returns: string
      }
      renombrar_familia: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      renombrar_marca: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      renombrar_rol: {
        Args: { p_clave: string; p_descripcion: string; p_nombre: string }
        Returns: Json
      }
      renombrar_rubro: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      renombrar_subfamilia: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      renombrar_subzona: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      renombrar_zona: {
        Args: { p_id: string; p_nombre: string }
        Returns: Json
      }
      repetir_pedido: {
        Args: { p_id: string; p_lineas: Json; p_oc?: string }
        Returns: Json
      }
      rescatar_envios_sunat: { Args: Record<PropertyKey, never>; Returns: Json }
      resumen_trazabilidad: { Args: { p_producto: string }; Returns: Json }
      serie_compras: {
        Args: { p_desde: string; p_grano?: string; p_hasta: string }
        Returns: {
          costo_total: number
          gastos: number
          ordenes: number
          periodo: string
          proveedores: number
          subtotal: number
        }[]
      }
      serie_ventas: {
        Args: { p_desde: string; p_grano?: string; p_hasta: string }
        Returns: {
          costo: number
          documentos: number
          margen: number
          margen_pct: number
          periodo: string
          unidades: number
          venta: number
          venta_con_costo: number
        }[]
      }
      series_segun_ambiente: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      siguiente_correlativo: {
        Args: {
          p_serie?: string
          p_tipo: Database["public"]["Enums"]["tipo_documento"]
        }
        Returns: number
      }
      siguiente_numero_interno: {
        Args: { p_tipo: Database["public"]["Enums"]["tipo_documento"] }
        Returns: string
      }
      soltar_bloqueo: {
        Args: { p_entidad: string; p_registro: string }
        Returns: undefined
      }
      stock_armable: { Args: { p_kit: string }; Returns: number }
      sunat_por_reintentar: { Args: Record<PropertyKey, never>; Returns: Json }
      sustitutos_de: {
        Args: { p_limit?: number; p_producto: string }
        Returns: {
          codigo: string
          descripcion: string
          diferencia_pct: number
          id: string
          marca: string
          mejor_oferta: boolean
          origen: string
          precio_minimo: number
          precio_venta: number
          prioridad: number
          stock: number
        }[]
      }
      tablero_clientes: {
        Args: {
          p_desde: string
          p_grano?: string
          p_hasta: string
          p_prev_desde: string
          p_prev_hasta: string
        }
        Returns: Json
      }
      tablero_compras: {
        Args: {
          p_desde: string
          p_grano?: string
          p_hasta: string
          p_proveedor?: string
        }
        Returns: Json
      }
      tablero_cotizaciones: {
        Args: {
          p_cliente?: string
          p_desde: string
          p_grano?: string
          p_hasta: string
        }
        Returns: Json
      }
      tablero_facturacion: {
        Args: {
          p_cliente?: string
          p_desde: string
          p_grano?: string
          p_hasta: string
        }
        Returns: Json
      }
      tablero_producto: {
        Args: {
          p_desde: string
          p_grano?: string
          p_hasta: string
          p_producto?: string
        }
        Returns: Json
      }
      tablero_ventas: {
        Args: {
          p_cliente?: string
          p_desde: string
          p_grano?: string
          p_hasta: string
        }
        Returns: Json
      }
      tiene_rol: { Args: { p_roles: string[] }; Returns: boolean }
      tomar_bloqueo: {
        Args: { p_entidad: string; p_forzar?: boolean; p_registro: string }
        Returns: Json
      }
      top_clientes_rango: {
        Args: { p_desde: string; p_hasta: string; p_limit?: number }
        Returns: {
          cliente: string
          cliente_id: string
          costo: number
          dias_entre_compras: number
          dias_sin_comprar: number
          documento: string
          documentos: number
          margen: number
          margen_pct: number
          primera_compra: string
          ultima_compra: string
          venta: number
        }[]
      }
      top_productos_rango: {
        Args: { p_desde: string; p_hasta: string; p_limit?: number }
        Returns: {
          cliente_principal: string
          cliente_principal_id: string
          cliente_principal_pct: number
          clientes: number
          codigo: string
          costo: number
          descripcion: string
          documentos: number
          marca: string
          margen: number
          margen_pct: number
          producto_id: string
          ultima_venta: string
          unidades: number
          venta: number
        }[]
      }
      ubigeo_de_sunat: { Args: { p_codigo: string }; Returns: string }
      ubigeo_departamentos: {
        Args: Record<PropertyKey, never>
        Returns: {
          departamento: string
          distritos: number
        }[]
      }
      ubigeo_distritos: {
        Args: { p_departamento: string; p_provincia: string }
        Returns: {
          codigo: string
          distrito: string
          origen: string
        }[]
      }
      ubigeo_provincias: {
        Args: { p_departamento: string }
        Returns: {
          distritos: number
          provincia: string
        }[]
      }
      unidad_admite_decimales: { Args: { p_unidad: string }; Returns: boolean }
      unidad_periodo: { Args: { p_grano: string }; Returns: string }
      usar_stock_en_vez_de_comprar: { Args: { p_item: string }; Returns: Json }
      vincular_guias_comprobante: {
        Args: { p_comprobante: string; p_guias: string[] }
        Returns: undefined
      }
      vincular_producto_linea: {
        Args: { p_item: string; p_producto: string }
        Returns: Json
      }
    }
    Enums: {
      canal_mensaje: "whatsapp" | "correo"
      condicion_pago: "contado" | "credito"
      disponibilidad_item: "inmediata" | "exterior" | "fabricacion"
      estado_compra: "registrada" | "recibida_parcial" | "recibida" | "anulada"
      estado_comprobante:
        | "emitido"
        | "parcial"
        | "pagado"
        | "vencido"
        | "anulado"
      estado_consulta_precio: "abierta" | "cerrada" | "anulada"
      estado_cotizacion:
        | "borrador"
        | "enviada"
        | "aprobada"
        | "rechazada"
        | "vencida"
        | "atendida"
        | "anulada"
      estado_guia: "borrador" | "emitida" | "anulada"
      estado_respuesta_precio:
        | "esperando"
        | "respondio"
        | "no_contesto"
        | "no_tiene"
      estado_sunat:
        | "no_enviado"
        | "pendiente"
        | "enviado"
        | "aceptado"
        | "observado"
        | "rechazado"
        | "baja_solicitada"
        | "baja_aceptada"
      rol_usuario:
        | "gerencia"
        | "admin"
        | "ventas"
        | "almacen"
        | "compras"
        | "cobranzas"
      severidad_alerta: "info" | "baja" | "media" | "alta" | "critica"
      tipo_ajuste:
        | "cuadre_inicial"
        | "descuadre"
        | "merma"
        | "devolucion_interna"
      tipo_compra: "local" | "importacion"
      tipo_documento:
        | "cotizacion"
        | "guia_remision"
        | "factura"
        | "boleta"
        | "nota_credito"
        | "nota_debito"
        | "compra"
        | "recepcion"
        | "ajuste_inventario"
      tipo_documento_identidad: "RUC" | "DNI" | "CE" | "PAS" | "SIN_DOC"
      tipo_movimiento:
        | "ingreso"
        | "salida"
        | "ajuste_positivo"
        | "ajuste_negativo"
      tipo_papel_proveedor: "guia" | "factura" | "otro" | "pago"
      uso_plantilla: "pedido_precio" | "cotizacion" | "cobranza" | "general"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      canal_mensaje: ["whatsapp", "correo"],
      condicion_pago: ["contado", "credito"],
      disponibilidad_item: ["inmediata", "exterior", "fabricacion"],
      estado_compra: ["registrada", "recibida_parcial", "recibida", "anulada"],
      estado_comprobante: [
        "emitido",
        "parcial",
        "pagado",
        "vencido",
        "anulado",
      ],
      estado_consulta_precio: ["abierta", "cerrada", "anulada"],
      estado_cotizacion: [
        "borrador",
        "enviada",
        "aprobada",
        "rechazada",
        "vencida",
        "atendida",
        "anulada",
      ],
      estado_guia: ["borrador", "emitida", "anulada"],
      estado_respuesta_precio: [
        "esperando",
        "respondio",
        "no_contesto",
        "no_tiene",
      ],
      estado_sunat: [
        "no_enviado",
        "pendiente",
        "enviado",
        "aceptado",
        "observado",
        "rechazado",
        "baja_solicitada",
        "baja_aceptada",
      ],
      rol_usuario: [
        "gerencia",
        "admin",
        "ventas",
        "almacen",
        "compras",
        "cobranzas",
      ],
      severidad_alerta: ["info", "baja", "media", "alta", "critica"],
      tipo_ajuste: [
        "cuadre_inicial",
        "descuadre",
        "merma",
        "devolucion_interna",
      ],
      tipo_compra: ["local", "importacion"],
      tipo_documento: [
        "cotizacion",
        "guia_remision",
        "factura",
        "boleta",
        "nota_credito",
        "nota_debito",
        "compra",
        "recepcion",
        "ajuste_inventario",
      ],
      tipo_documento_identidad: ["RUC", "DNI", "CE", "PAS", "SIN_DOC"],
      tipo_movimiento: [
        "ingreso",
        "salida",
        "ajuste_positivo",
        "ajuste_negativo",
      ],
      tipo_papel_proveedor: ["guia", "factura", "otro", "pago"],
      uso_plantilla: ["pedido_precio", "cotizacion", "cobranza", "general"],
    },
  },
} as const
