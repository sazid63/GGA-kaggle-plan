exec(open('verify13.py').read())
exec(open('trial13.py').read())
runs=[trial13(MODEL_AGENT,seed,12) for seed in range(131,139)]
print(sum(r['catches'] for r in runs),sum(r['skill_calls'] for r in runs))
json.dump(runs,open(sys.argv[2],'w'),indent=2)
