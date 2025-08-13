// ==============================
// 1. IMPORTS (si usás alguna librería como prompt-sync)
// ==============================
import promptSync from 'prompt-sync';
const prompt = promptSync();

// ==============================
// 2. CLASES DE DOMINIO
// ==============================
class Cuenta {
  #saldo;
  constructor(titular, numeroCuenta, saldoInicial = 0) {
    this.titular = titular;
    this.numeroCuenta = numeroCuenta;
    this.#saldo = saldoInicial;
  }

  depositar(monto) {
    if (monto <= 0) throw new Error("Monto inválido");
    this.#saldo += monto;
  }

  getSaldo() {
    return this.#saldo;
  }

  extraer(monto) {
    throw new Error("Método abstracto: implementar en subclase");
  }
}

class CajaDeAhorro extends Cuenta {
  extraer(monto) {
    if (monto > this.getSaldo()) throw new Error("Fondos insuficientes");
    this.depositar(-monto);
  }
}

class CuentaCorriente extends Cuenta {
  #limiteDescubierto;
  constructor(titular, numeroCuenta, saldoInicial, limite) {
    super(titular, numeroCuenta, saldoInicial);
    this.#limiteDescubierto = limite;
  }

  extraer(monto) {
    if (monto > this.getSaldo() + this.#limiteDescubierto)
      throw new Error("Supera el límite de descubierto");
    this.depositar(-monto);
  }
}

class Banco {
  constructor() {
    this.cuentas = new Map();
  }

  agregarCuenta(cuenta) {
    if (this.cuentas.has(cuenta.numeroCuenta))
      throw new Error("Número de cuenta ya existente");
    this.cuentas.set(cuenta.numeroCuenta, cuenta);
  }

  transferir(numOrigen, numDestino, monto) {
    const origen = this.cuentas.get(numOrigen);
    const destino = this.cuentas.get(numDestino);
    if (!origen || !destino) throw new Error("Cuenta no encontrada");
    origen.extraer(monto);
    destino.depositar(monto);
  }
}

// ==============================
// 3. CREACIÓN DEL BANCO Y DATOS DE PRUEBA
// ==============================
const banco = new Banco();
banco.agregarCuenta(new CajaDeAhorro("Juan Pérez", "CA001", 1000));
banco.agregarCuenta(new CuentaCorriente("Ana López", "CC001", 500, 300));

// ==============================
// 4. CLI - MENÚ
// ==============================
function mostrarMenu() {
  console.log("\n=== BANCO SIMPLE ===");
  console.log("1. Crear Cuenta");
  console.log("2. Depositar");
  console.log("3. Extraer");
  console.log("4. Transferir");
  console.log("5. Consultar Saldo");
  console.log("6. Salir");
}

let opcion;
do {
  mostrarMenu();
  opcion = prompt("Seleccione una opción: ");

  try {
    switch (opcion) {
      case "1":
        const titular = prompt("Nombre titular: ");
        const tipo = prompt("Tipo (CA/CC): ");
        const numero = prompt("Número de cuenta: ");
        const saldoInicial = parseFloat(prompt("Saldo inicial: "));
        if (tipo.toUpperCase() === "CA") {
          banco.agregarCuenta(new CajaDeAhorro(titular, numero, saldoInicial));
        } else {
          const limite = parseFloat(prompt("Límite descubierto: "));
          banco.agregarCuenta(new CuentaCorriente(titular, numero, saldoInicial, limite));
        }
        console.log("Cuenta creada con éxito.");
        break;

      case "2":
        {
          const num = prompt("Número de cuenta: ");
          const monto = parseFloat(prompt("Monto a depositar: "));
          banco.cuentas.get(num)?.depositar(monto);
          console.log("Depósito realizado.");
        }
        break;

      case "3":
        {
          const num = prompt("Número de cuenta: ");
          const monto = parseFloat(prompt("Monto a extraer: "));
          banco.cuentas.get(num)?.extraer(monto);
          console.log("Extracción realizada.");
        }
        break;

      case "4":
        {
          const origen = prompt("Cuenta origen: ");
          const destino = prompt("Cuenta destino: ");
          const monto = parseFloat(prompt("Monto a transferir: "));
          banco.transferir(origen, destino, monto);
          console.log("Transferencia realizada.");
        }
        break;

      case "5":
        {
          const num = prompt("Número de cuenta: ");
          const cuenta = banco.cuentas.get(num);
          if (!cuenta) throw new Error("Cuenta no encontrada");
          console.log(`Saldo actual: $${cuenta.getSaldo()}`);
        }
        break;

      case "6":
        console.log("Saliendo...");
        break;

      default:
        console.log("Opción inválida.");
    }
  } catch (error) {
    console.log(`Error: ${error.message}`);
  }
} while (opcion !== "6");
