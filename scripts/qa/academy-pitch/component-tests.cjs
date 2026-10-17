// Existing component regressions; preserve the previous run's evidence.
const fs=require('fs'), path=require('path'), Module=require('module');
const filename=path.resolve(__dirname,'../academy-ui/component-tests.cjs');
const source=fs.readFileSync(filename,'utf8').replace('.local-backups/academy-ui-components','.local-backups/academy-pitch-components');
const m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(path.dirname(filename));m._compile(source,filename);
