/*
  # Create quick quotes table

  1. New Tables
    - `quick_quotes`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `email` (text, required)
      - `phone` (text, required)
      - `service` (text, required)
      - `property_size` (text, required)
      - `frequency` (text, required)
      - `estimated_price` (integer, required)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `quick_quotes` table
    - Add policy for anonymous users to insert quotes
    - Add policy for authenticated users to read quotes
*/

CREATE TABLE IF NOT EXISTS quick_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  service text NOT NULL,
  property_size text NOT NULL,
  frequency text NOT NULL,
  estimated_price integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quick_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit quick quotes"
  ON quick_quotes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can read quick quotes"
  ON quick_quotes
  FOR SELECT
  TO authenticated
  USING (true);