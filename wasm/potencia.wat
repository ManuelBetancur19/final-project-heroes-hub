(module
  ;; Exporta la media de fuerza, inteligencia y velocidad como un número f64.
  (func $media (export "media")
    (param $fuerza f64)
    (param $inteligencia f64)
    (param $velocidad f64)
    (result f64)

    ;; Suma las tres estadísticas sin redondear.
    local.get $fuerza
    local.get $inteligencia
    f64.add
    local.get $velocidad
    f64.add

    ;; Divide la suma entre tres y devuelve el resultado f64.
    f64.const 3
    f64.div
  )
)
