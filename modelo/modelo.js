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
    // TODO 4A
    return this.#lineas.find((linea) => linea.producto.sku === sku);
  }
  agregar(producto, cantidad = 1) {
    // TODO 4B
    if (!(producto instanceof Producto)) {
      throw new ErrorValidacion("producto", "Solo se pueden añadir productos");
    }
    exigirEnteroPositivo("cantidad", cantidad);
    // TODO 4C
    const linea = this.#buscarLinea(producto.sku);
    const total = (linea ? linea.cantidad : 0) + cantidad;
    if (!producto.hayStock(total)) {
      throw new ErrorValidacion("stock", `No hay stock suficiente de ${producto.nombre}`);
    }
    if (linea) {
      linea.cantidad = total;
    } else {
      this.#lineas.push({ producto, cantidad });
    }
  }
  quitar(sku) {
    // TODO 4D
    const indice = this.#lineas.findIndex((linea) => linea.producto.sku === sku);
    if (indice === -1) {
      throw new ErrorValidacion("sku", `El producto ${sku} no está en el carrito`);
    }
    this.#lineas.splice(indice, 1);
  }
  vaciar() {
    // TODO 4E
    this.#lineas = [];
  }
  get lineas() {
    // TODO 4F
    return this.#lineas.map(({ producto, cantidad }) => ({ producto, cantidad }));
  }
  get unidades() {
    // TODO 4G
    return this.#lineas.reduce((suma, linea) => suma + linea.cantidad, 0);
  }
  get total() {
    // TODO 4H
    return redondear(this.#lineas.reduce(
      (suma, { producto, cantidad }) => suma + producto.precioConIVA() * cantidad, 0));
  }
  resumen() {
    // TODO 4I
    if (this.#lineas.length === 0) return "(carrito vacío)";
    const texto = this.#lineas.map(({ producto, cantidad }) => `${cantidad} × ${producto.resumen()}`);
    return [...texto, `TOTAL: ${formatearMoneda(this.total)}`].join("\n");
  }
  confirmarCompra() {
    // TODO 4J
    if (this.#lineas.length === 0) {
      throw new ErrorValidacion("carrito", "El carrito está vacío");
    }
    this.#lineas.forEach(({ producto, cantidad }) => {
      if (!producto.hayStock(cantidad)) {
        throw new ErrorValidacion("stock", `Ya no queda stock suficiente de ${producto.nombre}`);
      }
    });
    // TODO 4K
    const resultado = { unidades: this.unidades, total: this.total };
    this.#lineas.forEach(({ producto, cantidad }) => {
      producto.retirar(cantidad);
    });
    this.vaciar();
    return resultado;
  }
}

// PASO 5 · Datos API
export function crearProducto(registroApi) {
  // TODO 5A
  if (typeof registroApi !== "object" || registroApi === null) {
    throw new ErrorValidacion("registro", "El registro no es un objeto");
  }
  // TODO 5B
  const { sku, name, price, stock, discount } = registroApi;
  const datos = { sku, nombre: name, precio: price, stock };
  // TODO 5C
  if (discount !== undefined) {
    return new ProductoRebajado({ ...datos, descuento: discount });
  }
  return new Producto(datos);
}
export function construirCatalogo(registrosApi) {
  const validos = [];
  const rechazados = [];
  const skusVistos = new Set();
  // TODO 5D
  registrosApi.forEach((registro, indice) => {
    // TODO 5E
    try {
      const producto = crearProducto(registro);
      if (skusVistos.has(producto.sku)) {
        throw new ErrorValidacion("sku", `SKU duplicado: ${producto.sku}`);
      }
      skusVistos.add(producto.sku);
      validos.push(producto);
    } catch (error) {
      // TODO 5F
      if (error instanceof ErrorValidacion) {
        rechazados.push({ indice, sku: registro ? registro.sku : "(sin sku)", motivo: error.message });
      } else {
        throw error;
      }
    }
  });
  return { validos, rechazados };
}
