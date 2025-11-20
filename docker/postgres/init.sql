-- Configurações iniciais do PostgreSQL

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- Para buscas full-text

-- Configurar timezone
SET timezone = 'America/Sao_Paulo';

-- Mensagem de sucesso
SELECT 'Database initialized successfully!' as message;
