import pathlib
p = pathlib.Path('src/components/ui/text-reveal.tsx')
s = p.read_text(encoding='utf-8')
s = s.replace('import { cn } from "@/lib/utils"', 'import { cn } from "../../lib/utils"')
p.write_text(s, encoding='utf-8')
print('ok')
