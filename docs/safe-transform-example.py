df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

if "email" in df.columns:
    df = df[df["email"].notna()].copy()

if "full_name" in df.columns:
    parts = df["full_name"].fillna("").str.split(" ", n=1, expand=True)
    df["first_name"] = parts[0]
    df["last_name"] = parts[1].fillna("")

df = df
