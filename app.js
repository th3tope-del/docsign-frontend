let provider, signer, contract;

const address = "0x4b48aCf28ddFa5A2Fe44CaF9550Ca57df843FC62";

const abi = [
  "function createDocument(string,address[])",
  "function signDocument(uint256)",
  "function isComplete(uint256) view returns (bool)"
];

async function connect() {
  provider = new ethers.BrowserProvider(window.ethereum);
  signer = await provider.getSigner();

  document.getElementById("wallet").innerText =
    await signer.getAddress();

  contract = new ethers.Contract(address, abi, signer);
}

async function hashFile() {
  const file = document.getElementById("file").files[0];

  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);

  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

  document.getElementById("hash").innerText = hashHex;
}

async function createDoc() {
  const hash = document.getElementById("hash").innerText;
  let input = document.getElementById("addresses").value;

  let addresses = input ? input.split(",") : [];

  // 👇 авто добавляем препода
  addresses.push("0x0eC482e4c53D1fEFad01cD7C03D5A5340F466b12");

  const tx = await contract.createDocument(hash, addresses);
  await tx.wait();

  alert("Created!");
}

async function signDoc() {
  const id = document.getElementById("docId").value;

  const tx = await contract.signDocument(id);
  await tx.wait();

  alert("Signed!");
}

async function checkStatus() {
  const id = document.getElementById("docId").value;

  const done = await contract.isComplete(id);

  document.getElementById("status").innerText =
    done ? "✅ Done" : "⏳ Waiting";
}