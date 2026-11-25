-- Foto do topo da home, própria de cada imobiliária (a cidade, a fachada, a equipe...).
-- Vazia: a home usa a capa de um imóvel em destaque.
-- Crédito/origem só para foto de terceiros com licença livre (aparecem no site e em /creditos).
alter table public.agencies
  add column hero_image_url text,
  add column hero_image_credit text,
  add column hero_image_credit_url text;
