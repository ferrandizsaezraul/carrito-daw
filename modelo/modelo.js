/** MODELO · ALUMNADO · SOLO EDITAR ESTE ARCHIVO
 * Trabaja los TODO en orden. NO borres los export ni cambies los nombres.
 * Cuando una prueba falle, lee qué esperaba antes de pedir ayuda.
 */
import { crearFormateadorMoneda, redondear } from "../utils/numeros.js";

// PASO 1 · Configuración y validaciones
export const CONFIG = Object.freeze({ iva: 0.21, descuentoMaximo: 0.9, locale: "es-ES", moneda: "EUR" });
export const formatearMoneda = crearFormateadorMoneda(CONFIG.locale, CONFIG.moneda);
const PATRON_SKU = /^[A-Z]{3}-\d{4}$/;
export class ErrorValidacion extends Error {
  constructor(campo, mensaje) {
    super(mensaje);
    this.name = "ErrorValidacion";
    this.campo = campo;
  }
}
function exigirTexto(campo, valor, longitudMinima = 2) {
  // TODO 1A: si no es string o tiene pocos caracteres tras trim(), lanzar ErrorValidacion(campo, mensaje).
  if (typeof valor !== "string" || valor.trim().length < longitudMinima) {
    throw new ErrorValidacion(campo, `${campo} debe tener al menos ${longitudMinima} caracteres`);
  }
}
function exigirNumeroNoNegativo(campo, valor) {
  // TODO 1B: typeof number, Number.isFinite(valor) y valor >= 0.
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser un número mayor o igual que 0`);
  }
}


function exigirEnteroPositivo(campo, valor) {
  // TODO 1C: Number.isInteger(valor) y valor > 0.
  if (!Number.isInteger(valor) || valor <= 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser un entero mayor que 0`);
  }
}
function exigirEnteroNoNegativo(campo, valor) {
  // TODO 1D: Number.isInteger(valor) y valor >= 0.
  if (!Number.isInteger(valor) || valor < 0) {
    throw new ErrorValidacion(campo, `${campo} debe ser un entero mayor o igual que 0`);
  }
}



// PASO 2 · Producto
export class Producto {
  #sku; #nombre; #precio; #stock;
  constructor({ sku, nombre, precio, stock = 0 }) {
    // TODO 2A: comprobar PATRON_SKU.test(sku) y guardar #sku.
    if (typeof sku !== "string" || !PATRON_SKU.test(sku)) {
      throw new ErrorValidacion("sku", "El SKU debe tener el formato AAA-0000");
    }
    this.#sku = sku;
    // TODO 2B: asignar this.nombre y this.precio para pasar por los setters.
    this.nombre = nombre;
    this.precio = precio;
    // TODO 2C: validar stock y guardar #stock.
    exigirEnteroNoNegativo("stock", stock);
    this.#stock = stock;
  }
  get sku() { return this.#sku; }
  get nombre() { return this.#nombre; }
  set nombre(valor) {
    // TODO 2D
    exigirTexto("nombre", valor);
    this.#nombre = valor.trim();
  }
  get precio() { return this.#precio; }
  set precio(valor) {
    // TODO 2E
    exigirNumeroNoNegativo("precio", valor);
    this.#precio = valor;
  }
  get stock() { return this.#stock; }
  hayStock(cantidad = 1) {
    // TODO 2F
    return cantidad <= this.#stock;
  }
  reponer(cantidad) {
    // TODO 2G
    exigirEnteroPositivo("cantidad", cantidad);
    this.#stock += cantidad;
  }
  retirar(cantidad) {
    // TODO 2H
    exigirEnteroPositivo("cantidad", cantidad);
    if (!this.hayStock(cantidad)) {
      throw new ErrorValidacion("stock", `No hay stock suficiente de ${this.#nombre}`);
    }
    this.#stock -= cantidad;
  }
  precioConIVA() {
    // TODO 2I
    return redondear(this.#precio * (1 + CONFIG.iva));
  }
  resumen() {
    // TODO 2J
    return `${this.#nombre} (${this.#sku}) · ${formatearMoneda(this.precioConIVA())}`;
  }
  toJSON() {
    // TODO 2K
    return { sku: this.#sku, nombre: this.#nombre, precio: this.#precio, stock: this.#stock };
  }
}

// PASO 3 · Herencia
export class ProductoRebajado extends Producto {
  #descuento;
  constructor(datos) {
    super(datos);
    // TODO 3A
    const { descuento } = datos;
    if (typeof descuento !== "number" || !Number.isFinite(descuento) ||
        descuento <= 0 || descuento > CONFIG.descuentoMaximo) {
      throw new ErrorValidacion("descuento", `El descuento debe ser mayor que 0 y como máximo ${CONFIG.descuentoMaximo}`);
    }
    this.#descuento = descuento;
  }
  get descuento() { return this.#descuento; }
  precioConIVA() {
    // TODO 3B
    return redondear(super.precioConIVA() * (1 - this.#descuento));
  }
  resumen() {
    // TODO 3C
    return `${super.resumen()} [-${Math.round(this.#descuento * 100)} %]`;
  }
  toJSON() {
    // TODO 3D
    return { ...super.toJSON(), descuento: this.#descuento };
  }
}

// PASO 4 · Carrito
export class Carrito {
  #lineas = [];
  #buscarLinea(sku) {
    // TODO 4A: find sobre #lineas, comparando producto.sku.
  }
  agregar(producto, cantidad = 1) {
    // TODO 4B: validar instanceof Producto y cantidad positiva.
    // TODO 4C: sumar cantidad existente, comprobar stock TOTAL, actualizar o push.
  }
  quitar(sku) {
    // TODO 4D: findIndex y splice; si no existe, ErrorValidacion('sku', mensaje).
  }
  vaciar() {
    // TODO 4E: dejar #lineas vacío.
  }
  get lineas() {
    // TODO 4F: copia del array Y de cada registro {producto, cantidad}.
    return [];
  }
  get unidades() {
    // TODO 4G: reduce sumando cantidades.
    return 0;
  }
  get total() {
    // TODO 4H: reduce con producto.precioConIVA() * cantidad y redondear.
    return 0;
  }
  resumen() {
    // TODO 4I: si vacío '(carrito vacío)'; si no, líneas y TOTAL.
    return '(carrito vacío)';
  }
  confirmarCompra() {
    // TODO 4J: si vacío, error; PASADA 1 comprobar todas las líneas.
    // TODO 4K: guardar {unidades,total}; PASADA 2 retirar; vaciar y devolver resumen.
  }
}

// PASO 5 · Datos API
export function crearProducto(registroApi) {
  // TODO 5A: validar que sea objeto no null.
  // TODO 5B: mapear name->nombre, price->precio, discount->descuento.
  // TODO 5C: devolver Producto o ProductoRebajado según exista discount.
}
export function construirCatalogo(registrosApi) {
  const validos = [];
  const rechazados = [];
  const skusVistos = new Set();
  // TODO 5D: recorrer con forEach((registro, indice) => {...}).
  // TODO 5E: try/catch DENTRO; crearProducto, detectar duplicados, guardar válido.
  // TODO 5F: si ErrorValidacion, push {indice, sku, motivo}; si otro error, throw error.
  return { validos, rechazados };
}
