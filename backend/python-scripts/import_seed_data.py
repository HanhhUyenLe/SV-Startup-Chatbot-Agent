"""
Import seed data for remaining tables
- admission_methods (4 records)
- admission_timeline (7 records)
- admission_scores (30 records)
"""

import mysql.connector

def import_seed_data():
    sql_file = r'E:\DATT\chatbot_ui\backend\python-scripts\seed_remaining_tables.sql'
    
    print("Ket noi database...")
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support'
        )
        
        cursor = conn.cursor()
        print("Da ket noi ntt_student_support\n")
        
        print("Dang doc file SQL...")
        with open(sql_file, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        # Build complete statements
        statements = []
        current_statement = ""
        
        for line in lines:
            line = line.strip()
            if not line or line.startswith('--'):
                continue
            
            current_statement += " " + line
            
            if line.endswith(';'):
                statements.append(current_statement.strip())
                current_statement = ""
        
        print(f"Tong so SQL statements: {len(statements)}\n")
        
        print("Bat dau import...")
        success = 0
        failed = 0
        
        for i, statement in enumerate(statements, 1):
            try:
                cursor.execute(statement)
                success += 1
                if success % 10 == 0:
                    print(f"  Imported {success}/{len(statements)}...")
            except Exception as e:
                failed += 1
                stmt_preview = statement[:80] if len(statement) > 80 else statement
                print(f"  ERROR: {stmt_preview}...")
                print(f"    {str(e)[:100]}")
        
        conn.commit()
        
        print(f"\nSuccess: {success}, Failed: {failed}")
        print("\n" + "="*60)
        print("HOAN TAT IMPORT")
        print("="*60)
        
        # Verify all 4 tables
        tables = {
            'admission_methods': 4,
            'admission_timeline': 7,
            'admission_scores': 30,
            'majors': 78
        }
        
        print("\nKiem tra du lieu:")
        all_good = True
        
        for table, expected in tables.items():
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            actual = cursor.fetchone()[0]
            status = "OK" if actual == expected else "WARNING"
            print(f"  {table}: {actual} records (expected: {expected}) [{status}]")
            if actual != expected:
                all_good = False
        
        print("="*60)
        
        if all_good:
            print("THANH CONG! Tat ca du lieu da duoc import!")
            print("\nCac bang da san sang:")
            print("  - 4 phuong thuc tuyen sinh")
            print("  - 7 su kien lich trinh")
            print("  - 30 diem chuan")
            print("  - 78 nganh hoc")
        else:
            print("CANH BAO: Co bang khong dung so luong record!")
        
        print("\nBuoc tiep theo:")
        print("  1. Khoi dong backend: cd backend && node src/server.js")
        print("  2. Test API: http://localhost:3000/api/admission/methods")
        print("  3. Test frontend: cd frontend && ng serve")
        print("="*60)
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"LOI: {e}")
        return False
    
    return True

if __name__ == "__main__":
    import_seed_data()
