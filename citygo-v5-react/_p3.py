import pathlib
p = pathlib.Path('src/App.tsx')
s = p.read_text(encoding='utf-8')
old = """            displacementScale={-140}
            displace={lite ? 0 : 0.35}
            backgroundOpacity={0.06}
            brightness={62}
            opacity={0.88}
            blur={10}
            saturation={1.15}
            performanceMode={lite ? 'low' : 'high'}"""
new = """            distortionScale={-140}
            displace={lite ? 0 : 0.35}
            refraction={!lite}
            backgroundOpacity={0.06}
            brightness={62}
            opacity={0.88}
            blur={10}
            saturation={1.15}"""
assert old in s
s = s.replace(old, new, 1)
p.write_text(s, encoding='utf-8')
print('ok')
