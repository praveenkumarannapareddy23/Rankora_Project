import json
import importlib.util
import sys
from pathlib import Path

# Load ml_models.py directly to avoid package import issues
ml_path = Path(__file__).parent / 'ml_models.py'
spec = importlib.util.spec_from_file_location('ml_models', str(ml_path))
ml = importlib.util.module_from_spec(spec)
sys.modules['ml_models'] = ml
spec.loader.exec_module(ml)

ml_models = getattr(ml, 'ml_models')

print('Calling ml_models.predict with sample input...')
res = ml_models.predict({'rank': 1000, 'category': 'OC', 'gender': 'male', 'branch':'CSE','region':'Unknown','year':2024,'college':'TestCollege'})

print('Result type:', type(res))

try:
    dumped = json.dumps(res)
    print('JSON dump succeeded. Length:', len(dumped))
    print('Sample output:', dumped[:1000])
except Exception as e:
    print('JSON dump failed:', repr(e))
    print('Raw result:', res)
