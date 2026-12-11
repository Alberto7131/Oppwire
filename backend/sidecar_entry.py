"""PyInstaller entry point: the package's own __main__ uses relative imports, so it cannot be the top-level script."""
from oppwire.__main__ import main

if __name__ == "__main__":
    main()
