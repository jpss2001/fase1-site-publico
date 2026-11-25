/**
 * Preparação dos testes de integração: carrega o .env.local (URL e chaves do Supabase).
 */
import { config } from "dotenv";

config({ path: ".env.local" });
