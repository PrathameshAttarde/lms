import { neon } from '@neondatabase/serverless'

const dbUrl = process.env.DATABASE_URL?.replace(/^['"]|['"]$/g, '')
const sql_neon = neon(dbUrl!)

export const sql = async (
  strings: TemplateStringsArray | string,
  ...values: unknown[]
) => {
  let query = ""
  if (typeof strings === "string") {
    query = strings
  } else {
    // Build the query string with $1, $2, etc. placeholders for PostgreSQL
    query = strings[0]
    for (let i = 1; i < strings.length; i++) {
      query += `$${i}` + strings[i]
    }
  }

  try {
    const result = await sql_neon(query, values)
    
    // Neon returns rows directly from the promise if it's a select or has RETURNING
    // Most logic expects an array of rows.
    return result
  } catch (error) {
    console.error('Database error:', error)
    throw error
  }
}

export type SqlQuery = typeof sql
