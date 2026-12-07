-- Migration to add created_at timestamp to orders table
-- Generated on 2026-11-14

ALTER TABLE orders
ADD COLUMN created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();
