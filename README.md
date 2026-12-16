### Puntos clave a tener en cuenta:

* **El doble guion (`--`):** En `npm start -- --help`, el `--` le indica a `npm` que no interprete `--help` como un flag propio de npm, sino que se lo pase íntegro a tu script `bin/tareas.js`.
* **Diferencia con `EVIDENCIA.md`:** 
  * En `README.md` van las **instrucciones** para que otro usuario sepa qué comandos correr.
  * En `EVIDENCIA.md` va la **salida real en texto** que devolvió tu terminal al correr esos comandos (tu versión de Node, la versión de OpenSpec y la salida de la ayuda).

¿Tu archivo `package.json` ya tiene configurado el script `"start": "node bin/tareas.js"`?
