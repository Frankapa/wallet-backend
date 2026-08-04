CREATE DATABASE wallet_db;

-- Table: public.users

-- DROP TABLE IF EXISTS public.users;

CREATE TABLE IF NOT EXISTS public.users
(
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    full_name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    email character varying(255) COLLATE pg_catalog."default" NOT NULL,
    password_hash text COLLATE pg_catalog."default" NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    phone_number character varying(20) COLLATE pg_catalog."default",
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_email_key UNIQUE (email),
    CONSTRAINT users_phone_number_key UNIQUE (phone_number)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.users
    OWNER to postgres;
-- Index: idx_users_email

-- DROP INDEX IF EXISTS public.idx_users_email;

CREATE INDEX IF NOT EXISTS idx_users_email
    ON public.users USING btree
    (email COLLATE pg_catalog."default" ASC NULLS LAST)
    TABLESPACE pg_default;


-- Table: public.wallets

-- DROP TABLE IF EXISTS public.wallets;

CREATE TABLE IF NOT EXISTS public.wallets
(
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    wallet_number character varying(20) COLLATE pg_catalog."default" NOT NULL,
    balance numeric(15,2) DEFAULT 0.00,
    status character varying(20) COLLATE pg_catalog."default" DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT wallets_pkey PRIMARY KEY (id),
    CONSTRAINT wallets_user_id_key UNIQUE (user_id),
    CONSTRAINT wallets_wallet_id_key UNIQUE (wallet_number),
    CONSTRAINT fk_wallet_user FOREIGN KEY (user_id)
        REFERENCES public.users (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE,
    CONSTRAINT wallet_status_check CHECK (status::text = ANY (ARRAY['active'::character varying, 'inactive'::character varying, 'blocked'::character varying]::text[]))
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.wallets
    OWNER to postgres;
-- Index: idx_wallet_number

-- DROP INDEX IF EXISTS public.idx_wallet_number;

CREATE INDEX IF NOT EXISTS idx_wallet_number
    ON public.wallets USING btree
    (wallet_number COLLATE pg_catalog."default" ASC NULLS LAST)
    TABLESPACE pg_default;


-- Table: public.transfers

-- DROP TABLE IF EXISTS public.transfers;

CREATE TABLE IF NOT EXISTS public.transfers
(
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    sender_wallet_id uuid NOT NULL,
    receiver_wallet_id uuid NOT NULL,
    amount numeric(15,2) NOT NULL,
    status character varying(20) COLLATE pg_catalog."default" DEFAULT 'success'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    reference character varying(100) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT transfers_pkey PRIMARY KEY (id),
    CONSTRAINT transfers_reference_key UNIQUE (reference),
    CONSTRAINT fk_sender_wallet FOREIGN KEY (sender_wallet_id)
        REFERENCES public.wallets (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,
    CONSTRAINT transfer_status_check CHECK (status::text = ANY (ARRAY['pending'::character varying, 'success'::character varying, 'failed'::character varying]::text[]))
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.transfers
    OWNER to postgres;
-- Index: idx_transfer_reference

-- DROP INDEX IF EXISTS public.idx_transfer_reference;

CREATE INDEX IF NOT EXISTS idx_transfer_reference
    ON public.transfers USING btree
    (reference COLLATE pg_catalog."default" ASC NULLS LAST)
    TABLESPACE pg_default;


-- Table: public.transactions

-- DROP TABLE IF EXISTS public.transactions;

CREATE TABLE IF NOT EXISTS public.transactions
(
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    wallet_id uuid NOT NULL,
    reference character varying(100) COLLATE pg_catalog."default" NOT NULL,
    type character varying(20) COLLATE pg_catalog."default" NOT NULL,
    amount numeric(15,2) NOT NULL,
    balance_before numeric(15,2) NOT NULL,
    balance_after numeric(15,2) NOT NULL,
    description text COLLATE pg_catalog."default",
    status character varying(20) COLLATE pg_catalog."default" DEFAULT 'success'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT transactions_pkey PRIMARY KEY (id),
    CONSTRAINT transactions_reference_key UNIQUE (reference),
    CONSTRAINT fk_transaction_wallet FOREIGN KEY (wallet_id)
        REFERENCES public.wallets (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE CASCADE,
    CONSTRAINT transaction_type_check CHECK (type::text = ANY (ARRAY['deposit'::character varying, 'withdrawal'::character varying, 'transfer_in'::character varying, 'transfer_out'::character varying]::text[])),
    CONSTRAINT transaction_status_check CHECK (status::text = ANY (ARRAY['pending'::character varying, 'success'::character varying, 'failed'::character varying]::text[]))
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.transactions
    OWNER to postgres;
-- Index: idx_transaction_reference

-- DROP INDEX IF EXISTS public.idx_transaction_reference;

CREATE INDEX IF NOT EXISTS idx_transaction_reference
    ON public.transactions USING btree
    (reference COLLATE pg_catalog."default" ASC NULLS LAST)
    TABLESPACE pg_default;
-- Index: idx_transaction_wallet

-- DROP INDEX IF EXISTS public.idx_transaction_wallet;

CREATE INDEX IF NOT EXISTS idx_transaction_wallet
    ON public.transactions USING btree
    (wallet_id ASC NULLS LAST)
    TABLESPACE pg_default;