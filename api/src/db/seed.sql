-- 2. Usuarios (3 compradores + 3 usuarios de cooperativa)
INSERT INTO usuario (id, email, password_hash, rol, localidad) VALUES
  -- Compradores
  ('550e8400-e29b-41d4-a716-446655440001', 'sol@feria.test', 'sol123', 'comprador', NULL),
  ('550e8400-e29b-41d4-a716-446655440003', 'luz@feria.test', 'luz123', 'comprador', 'Tilcara, Jujuy'),
  ('550e8400-e29b-41d4-a716-446655440004', 'juan@feria.test', 'juan123', 'comprador', 'San Salvador de Jujuy, Jujuy'),
  -- Cooperativas
  ('550e8400-e29b-41d4-a716-446655440002', 'cauqueva@feria.test', 'cauqueva123', 'cooperativa', 'Maimará, Jujuy'),
  ('550e8400-e29b-41d4-a716-446655440005', 'punha@feria.test', 'punha123', 'cooperativa', 'Abra Pampa, Jujuy'),
  ('550e8400-e29b-41d4-a716-446655440006', 'churqui@feria.test', 'churqui123', 'cooperativa', 'Tilcara, Jujuy')
ON CONFLICT (id) DO NOTHING;

-- 3. Cooperativas (3 cooperativas vinculadas a sus usuarios)
INSERT INTO cooperativa (id, usuario_id, nombre, localidad) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440002', 'CAUQUEVA', 'Maimará, Jujuy'),
  ('550e8400-e29b-41d4-a716-446655440100', '550e8400-e29b-41d4-a716-446655440005', 'Cooperativa P.U.N.H.A.', 'Abra Pampa, Jujuy'),
  ('550e8400-e29b-41d4-a716-446655440200', '550e8400-e29b-41d4-a716-446655440006', 'Cooperativa El Churqui', 'Tilcara, Jujuy')
ON CONFLICT (id) DO NOTHING;

-- 4. Productos (32 productos en total: 12 con imagen local y 20 sin imagen)
INSERT INTO producto (id, cooperativa_id, nombre, descripcion, precio, stock, imagen_url, activo) VALUES
  -- CAUQUEVA (11 productos - Maimará)
  ('550e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440000', 'Papa collareja andina', 'Papas de variedades andinas cultivadas en la Quebrada.', 3200.00, 12, '/imagenes/papa-collareja.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440000', 'Quinua de la Quebrada', 'Grano andino producido por familias agricultoras.', 4500.00, 8, '/imagenes/quinua.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440000', 'Maíz andino', 'Maíz capia y morado seleccionado de cosecha local.', 2800.00, 10, '/imagenes/maiz-andino.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440016', '550e8400-e29b-41d4-a716-446655440000', 'Dulce de cayote artesanal', 'Elaborado en paila con cayotes de Maimará.', 5200.00, 6, '/imagenes/dulce-cayote.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440000', 'Oca andina fresca', 'Tubérculo dulce de altura cosechado en Maimará.', 2900.00, 14, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440000', 'Papalisa (ulluco) de cerro', 'Variedad tradicional ideal para guisos y ensaladas.', 3400.00, 10, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440000', 'Harina de maíz morado', 'Molida a piedra, ideal para api y repostería regional.', 3100.00, 18, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440000', 'Habas secas peladas', 'Cosecha de temporada de familias agricultoras de la Quebrada.', 2600.00, 16, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440000', 'Choclo capia en grano', 'Granos secos seleccionados para humitas y tamales.', 2700.00, 15, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440028', '550e8400-e29b-41d4-a716-446655440000', 'Ajo de altura en ristra', 'Ajo morado aromático cultivado en suelo andino.', 3500.00, 9, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440029', '550e8400-e29b-41d4-a716-446655440000', 'Dulce de membrillo en pan', 'Elaboración artesanal sin conservantes en Maimará.', 4100.00, 8, NULL, TRUE),

  -- Cooperativa P.U.N.H.A. (11 productos - Abra Pampa)
  ('550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440100', 'Aguayo tejido en telar', 'Tejido artesanal en fibra de llama de la Puna.', 28000.00, 4, '/imagenes/aguayo-telar.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440100', 'Chal de lana de llama', 'Prenda tejida artesanalmente en Abra Pampa.', 19500.00, 3, '/imagenes/chal-llama.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440017', '550e8400-e29b-41d4-a716-446655440100', 'Charqui de llama estacionado', 'Carne deshidratada tradicional de altura.', 9800.00, 7, '/imagenes/charqui-llama.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440018', '550e8400-e29b-41d4-a716-446655440100', 'Media de lana de oveja hilada', 'Tejido abrigado con tintes naturales.', 6500.00, 9, '/imagenes/media-lana.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440033', '550e8400-e29b-41d4-a716-446655440100', 'Poncho liviano de llama', 'Tejido a mano en telar criollo con flecos naturales.', 45000.00, 2, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440034', '550e8400-e29b-41d4-a716-446655440100', 'Gorro chullo tejido', 'Lana de llama hilada a mano con motivos andinos.', 8900.00, 12, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440035', '550e8400-e29b-41d4-a716-446655440100', 'Guantes de lana de llama', 'Abrigo artesanal de la Puna en tonos naturales.', 7200.00, 11, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440036', '550e8400-e29b-41d4-a716-446655440100', 'Bufanda de fibra de alpaca', 'Prenda suave tejida con tintes vegetales de la zona.', 16500.00, 5, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440037', '550e8400-e29b-41d4-a716-446655440100', 'Camino de mesa barracán', 'Tejido rústico tradicional para decoración del hogar.', 18200.00, 4, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440038', '550e8400-e29b-41d4-a716-446655440100', 'Alpargatas con detalle en aguayo', 'Calzado artesanal con tela tejida en telar.', 14800.00, 6, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440039', '550e8400-e29b-41d4-a716-446655440100', 'Faja andina tejida', 'Accesorio ceremonial y decorativo hecho en Abra Pampa.', 11500.00, 7, NULL, TRUE),

  -- Cooperativa El Churqui (10 productos - Tilcara)
  ('550e8400-e29b-41d4-a716-446655440019', '550e8400-e29b-41d4-a716-446655440200', 'Manzanas deshidratadas', 'Rodajas crocantes secadas al sol de la Quebrada.', 3900.00, 15, '/imagenes/manzanas-deshidratadas.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440200', 'Queso de cabra artesanal', 'Horma madurada de productores de Tilcara.', 7400.00, 5, '/imagenes/queso-cabra.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440200', 'Miel multifloral de altura', 'Miel pura cosechada en valles interandinos.', 5800.00, 11, '/imagenes/miel-altura.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440200', 'Hierbas aromáticas de cerro', 'Mezcla de muña, rica-rica y cedrón seco.', 2400.00, 20, '/imagenes/hierbas-cerro.jpeg', TRUE),
  ('550e8400-e29b-41d4-a716-446655440044', '550e8400-e29b-41d4-a716-446655440200', 'Vino artesanal de altura', 'Vino tinto de producción familiar en la Quebrada de Humahuaca.', 8500.00, 9, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440045', '550e8400-e29b-41d4-a716-446655440200', 'Escabeche de llama en frasco', 'Conserva tradicional elaborada con especias locales.', 6900.00, 10, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440046', '550e8400-e29b-41d4-a716-446655440200', 'Arrope de tuna', 'Endulzante natural concentrado de frutos de la zona.', 5600.00, 8, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440047', '550e8400-e29b-41d4-a716-446655440200', 'Mermelada de durazno de cerro', 'Fruta de estación cocida a fuego lento en Tilcara.', 4300.00, 12, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440048', '550e8400-e29b-41d4-a716-446655440200', 'Muña-muña en hebras', 'Hierba digestiva seca recolectada en altura.', 2100.00, 22, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440049', '550e8400-e29b-41d4-a716-446655440200', 'Rica-rica aromática seca', 'Infusión tradicional de la Quebrada para mate o té.', 2200.00, 20, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440050', '550e8400-e29b-41d4-a716-446655440200', 'Muña-muña en hebras', 'Hierba digestiva seca recolectada en altura.', 2100.00, 22, NULL, TRUE),
  ('550e8400-e29b-41d4-a716-446655440051', '550e8400-e29b-41d4-a716-446655440200', 'Rica-rica aromática seca', 'Infusión tradicional de la Quebrada para mate o té.', 2200.00, 20, NULL, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 5. Pedidos de ejemplo (1 por cada cooperativa y comprador)
INSERT INTO pedido (id, comprador_id, cooperativa_id, estado, total) VALUES
  ('550e8400-e29b-41d4-a716-446655440030', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'recibido', 6400.00),
  ('550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440100', 'preparado', 19500.00),
  ('550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440200', 'entregado', 11300.00)
ON CONFLICT (id) DO NOTHING;

INSERT INTO detalle_pedido (id, pedido_id, producto_id, cantidad, precio_unitario) VALUES
  ('550e8400-e29b-41d4-a716-446655440040', '550e8400-e29b-41d4-a716-446655440030', '550e8400-e29b-41d4-a716-446655440010', 2, 3200.00),
  ('550e8400-e29b-41d4-a716-446655440041', '550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440014', 1, 19500.00),
  ('550e8400-e29b-41d4-a716-446655440042', '550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440019', 1, 3900.00),
  ('550e8400-e29b-41d4-a716-446655440043', '550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440020', 1, 7400.00)
ON CONFLICT (id) DO NOTHING;