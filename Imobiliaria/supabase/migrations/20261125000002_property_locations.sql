-- Cidades/bairros distintos dos imóveis publicados (para os filtros da busca).
-- security_invoker: a RLS de `properties` vale para quem consulta a view.
create view public.property_locations
with (security_invoker = true) as
select distinct agency_id, city, neighborhood
from public.properties
where published = true;

grant select on public.property_locations to anon, authenticated;
