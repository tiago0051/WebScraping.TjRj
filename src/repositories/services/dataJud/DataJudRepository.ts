import DataJudStatesUrls from "./DataJudStatesUrls.json";

export class DataJudRepository {
  private statesUrls = DataJudStatesUrls;

  public async findProcesses(processNumber: string) {
    const stateUrl = this.statesUrls.find(
      (stateUrl) => processNumber.split(stateUrl.codigo)[0].length === 13
    );

    if (!stateUrl) throw Error("Estado do processo não encontrado");

    const body = {
      query: {
        match: {
          numeroProcesso: processNumber,
        },
      },
    };

    const response = await fetch(stateUrl.url, {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "APIKey cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw==",
      },
    });

    const responseJson = await response.json();
  }
}
