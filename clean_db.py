import sqlite3

def clean_db():
    conn = sqlite3.connect('d:/Fitsense ai/backend/fitsense.db')
    c = conn.cursor()
    c.execute("DELETE FROM products WHERE category IN ('test', 'x')")
    print('Rows deleted:', c.rowcount)
    conn.commit()
    
    # Cascade delete size charts (foreign key might not be PRAGMA enforced, so we do it manually if needed)
    c.execute("DELETE FROM size_charts WHERE product_id NOT IN (SELECT id FROM products)")
    conn.commit()
    print('Orphan size charts deleted:', c.rowcount)
    conn.close()

if __name__ == "__main__":
    clean_db()
