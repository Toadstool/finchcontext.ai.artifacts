"""pytest config for the Layer 2 example-validation suite.

Makes the sibling helper module importable regardless of where pytest is
invoked from.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
