-- Crédito das fotos (autor + licença) e link da origem.
-- Obrigatório para fotos de terceiros com licença livre (CC BY / CC BY-SA), como as de
-- demonstração do seed. Fotos próprias da imobiliária deixam os dois campos vazios
-- e nada aparece no site.
alter table public.property_photos
  add column credit text,
  add column credit_url text;
