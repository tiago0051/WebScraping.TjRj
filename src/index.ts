import puppeteer from "puppeteer";
import xlsx from "node-xlsx";
import { DataJudRepository } from "./repositories/services/dataJud/DataJudRepository";

const tjrjEndpoint =
  "https://www3.tjrj.jus.br/consultaprocessual/api/processos/por-numeracao-unica";

// async function pesquisarProcesso(processNumber, linha, stateNumber) {
//   return await new Promise(async (resolve) => {
//     const page = await browser.newPage();

//     page.on("response", async (response) => {
//       if (response.url() === tjrjEndpoint) {
//         const responseJson = await response.json();

//         if (responseJson.length === 1) {
//           const responseObject = responseJson[0];

//           if (responseObject.classe.includes("PJe")) {
//             console.log(linha, processNumber, "pje");
//           } else {
//             await imprimirProcesso(page, processNumber, linha);
//           }
//         }

//         if (responseJson.length > 1) {

//           const processLastUpdatedIndex = await getProcessInfoTjRj(
//             processNumber
//           );

//           const responseObject = responseJson[processLastUpdatedIndex];

//           if (!responseObject) {
//             console.log(
//               linha,
//               processNumber,
//               "ultima atualização não encontrada no tjrj"
//             );
//           } else if (responseObject.classe.includes("PJe")) {
//             console.log(linha, processNumber, "pje");
//           } else {
//             const numeroProcesso = responseObject.numProcesso;

//             await page.click(`text=${numeroProcesso}`);

//             if (responseObject.classe.toUpperCase().includes("APELAÇÃO")) {
//               await imprimirApelacao(page, processNumber, linha);
//             } else {
//               await imprimirProcesso(page, processNumber, linha);
//             }
//           }
//         }

//         await page.close();
//         resolve();
//       }
//     });

//     await page.goto(
//       "https://www3.tjrj.jus.br/consultaprocessual/#/conspublica"
//     );

//     await page.waitForSelector('input[name="numeroProcesso"]');

//     await page.focus('input[name="numeroProcesso"]');
//     await page.keyboard.type(processNumber.replace(stateNumber, ""));

//     await page.click("#botaoPesquisarProcesso");

//     await page.waitForResponse(tjrjEndpoint);
//   });
// }

// async function imprimirProcesso(page, processNumber, linha) {
//   await page.waitForSelector("text=Processo Nº");

//   await page.click("text=Todos os Movimentos");

//   await page.waitForSelector("#buscarMovimentacao123");

//   await page.screenshot({
//     path: `./prints/${processNumber}-${linha}.png`,
//     fullPage: true,
//   });
// }

// async function imprimirApelacao(page, processNumber, linha) {
//   await page.waitForSelector("text=Processo No:");

//   await page.screenshot({
//     path: `./prints/${processNumber}-${linha}.png`,
//     fullPage: true,
//   });
// }

function getProcessesNumbersList(): string[] {
  const workSheetsFromFile = xlsx.parse(`./processos.xlsx`);

  const workSheet = workSheetsFromFile[0];

  const rows = workSheet.data;
  const header = rows[0];

  const rowsOutHeader = workSheet.data.filter((_, index) => index > 0);

  const dictionaryNoFiltered = rowsOutHeader.map((row) =>
    row
      .map((item, index) => {
        const headerColumn = header[index];

        if (!headerColumn) return null;

        return [headerColumn, item];
      })
      .filter((item) => item !== null)
  );

  const dictionary = dictionaryNoFiltered.filter((row) => row.length > 0);

  const rowsObjects = dictionary.map((row) => Object.fromEntries(row));

  const processesNumbers = rowsObjects.map((row) => row.UF);

  return processesNumbers;
}

async function main() {
  const browser = await puppeteer.launch({
    headless: true,
  });

  const dataJudRepository = new DataJudRepository();

  const processesNumbers = getProcessesNumbersList();

  async function queueProcesses(index: number) {
    if (index < processesNumbers.length) {
      const processes = await dataJudRepository.findProcesses(
        processesNumbers[index]
      );

      queueProcesses(index + 1);
    }
  }
}

main();
