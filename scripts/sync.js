import 'dotenv/config';
import {Store} from '../server/store.js';
import {synchronize} from '../server/senamhi.js';
const store=new Store();
if(!store.pool)throw Error('La sincronización persistente requiere DATA_MODE=postgres');
try{await synchronize(store);console.log(JSON.stringify(await store.syncState(),null,2));}finally{await store.pool.end()}
