import { NodeSSH } from "node-ssh";
const ssh = new NodeSSH();

const slave = {
  host: "192.168.0.39",
  username: "kongleejie",
  privateKey: "C:/Users/MohammadFikriBinDin/.ssh/id_rsa"
};

(async () => {
  console.log(`🔗 Connecting to slave ${slave.host}...`);
  try {
    await ssh.connect(slave);

    const result = await ssh.execCommand("npm run test", {
      cwd: "C:\\Users\\KongLeeJie\\Downloads\\UTP_v1.0_loginTest1\\UTP_PWC_test"
    });

    console.log(`✅ Slave output:\n${result.stdout}`);
    console.error(`⚠️ Slave errors:\n${result.stderr}`);
  } catch (err) {
    console.error(`❌ Failed to run on ${slave.host}:`, err);
  }
})();
