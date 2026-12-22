from getpass import getpass
from db import q, init_db, pool
from auth import Register, hash_password

d = Register(name=input("Name: "), email=input("Email: "), password=getpass("Password (8+): "))
init_db()
q("""INSERT INTO users(name,email,password_hash,role) VALUES(%s,%s,%s,'admin')
  ON CONFLICT (email) DO UPDATE SET name=excluded.name, password_hash=excluded.password_hash, role='admin'""",
  (d.name, d.email.lower(), hash_password(d.password)), False)
pool.close()
print("Admin ready")
