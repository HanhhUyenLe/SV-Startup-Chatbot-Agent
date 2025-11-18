"""
Simple SQL import script - Execute SQL file directly
"""

import mysql.connector

def run_sql_import():
    sql_file = r'E:\DATT\chatbot_ui\backend\python-scripts\import_complete_real_data.sql'
    
    print("Ket noi database...")
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',  # Empty password
            database='ntt_student_support'
        )
        
        cursor = conn.cursor()
        print("Da ket noi ntt_student_support")
        
        print(f"\nDang doc file SQL...")
        with open(sql_file, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        # Build complete statements (handle multi-line INSERT)
        statements = []
        current_statement = ""
        
        for line in lines:
            line = line.strip()
            # Skip comments and empty lines
            if not line or line.startswith('--'):
                continue
            
            current_statement += " " + line
            
            # Check if statement is complete (ends with ;)
            if line.endswith(';'):
                statements.append(current_statement.strip())
                current_statement = ""
        
        print(f"Tong so SQL statements: {len(statements)}")
        
        print("\nBat dau import...")
        success = 0
        failed = 0
        
        for i, statement in enumerate(statements, 1):
            try:
                cursor.execute(statement)
                success += 1
                if success % 20 == 0:
                    print(f"  Imported {success}/{len(statements)}...")
            except Exception as e:
                failed += 1
                # Print first 100 chars of failed statement
                stmt_preview = statement[:100] if len(statement) > 100 else statement
                print(f"  ERROR statement {i}: {stmt_preview}...")
                print(f"    {str(e)[:100]}")
        
        print(f"\nSuccess: {success}, Failed: {failed}")
        
        conn.commit()
        print("\n" + "="*60)
        print("HOAN TAT IMPORT")
        print("="*60)
        
        # Verify
        cursor.execute("SELECT COUNT(*) FROM admission_methods")
        print(f"admission_methods: {cursor.fetchone()[0]} records")
        
        cursor.execute("SELECT COUNT(*) FROM admission_timeline")
        print(f"admission_timeline: {cursor.fetchone()[0]} records")
        
        cursor.execute("SELECT COUNT(*) FROM majors")
        majors_count = cursor.fetchone()[0]
        print(f"majors: {majors_count} records (EXPECTED: 78)")
        
        cursor.execute("SELECT COUNT(*) FROM admission_scores")
        print(f"admission_scores: {cursor.fetchone()[0]} records")
        
        print("="*60)
        
        if majors_count == 78:
            print("THANH CONG! Tat ca 78 nganh hoc da duoc import!")
        else:
            print(f"CANH BAO: Chi import duoc {majors_count}/78 nganh")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"LOI: {e}")

if __name__ == "__main__":
    run_sql_import()
