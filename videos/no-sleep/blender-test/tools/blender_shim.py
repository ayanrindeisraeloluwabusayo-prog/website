# Stand-in for the blender program, run with the python of a venv that has `pip install bpy` (Blender 5.3 as a package):
#   #!/bin/sh
#   exec <venv>/bin/python <this file> "$@"
# It handles --version and `-b [--factory-startup] -P script -- args` like the real blender command.
"""Stand-in for the `blender` program: runs Blender's official Python package (bpy 5.3) with the same command line
(-b --factory-startup --python-exit-code 1 -P script.py -- args). Used because only the Python package installs here."""
import sys, runpy, traceback
args = sys.argv[1:]
if '--version' in args or '-v' in args:
    import bpy; print('Blender ' + bpy.app.version_string); sys.exit(0)
script = None
for flag in ('-P', '--python'):
    if flag in args: script = args[args.index(flag) + 1]
sys.argv = ['blender'] + args              # scripts read their own options after '--'
import bpy
if script is None: sys.exit(0)
try:
    runpy.run_path(script, run_name='__main__')
except SystemExit as e:
    sys.exit(e.code if isinstance(e.code, int) else 0)
except Exception:
    traceback.print_exc(); sys.exit(1)
sys.exit(0)
