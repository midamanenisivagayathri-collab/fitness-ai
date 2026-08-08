import pandas as pd
import json
import os

def extract_brands():
    data = {}

    try:
        df_mc = pd.read_csv('app/datasets/modcloth_cleaned.csv')
        mc_sizes = df_mc['size'].dropna().unique().tolist()
        # Ensure sizes are strings and sorted
        mc_sizes = sorted([str(s) for s in mc_sizes])
        data['ModCloth'] = {'sizes': mc_sizes}
        print(f"Extracted ModCloth: {len(mc_sizes)} sizes")
    except Exception as e:
        print('Error ModCloth:', e)

    try:
        df_rtr = pd.read_csv('app/datasets/renttherunway_cleaned_data.csv')
        rtr_sizes = df_rtr['size'].dropna().unique().tolist()
        rtr_sizes = sorted([str(s) for s in rtr_sizes])
        data['Rent the Runway'] = {'sizes': rtr_sizes}
        print(f"Extracted Rent the Runway: {len(rtr_sizes)} sizes")
    except Exception as e:
        print('Error RTR:', e)

    # Ensure dir exists
    os.makedirs('app/datasets', exist_ok=True)
    out_path = 'app/datasets/brands_meta.json'
    with open(out_path, 'w') as f:
        json.dump(data, f, indent=2)
    print(f"Saved to {out_path}")

if __name__ == '__main__':
    extract_brands()
