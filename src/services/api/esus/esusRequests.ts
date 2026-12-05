import { provider } from "../provider";

export class EsusRequests {
  private static readonly BASE_ROUTE = "/esus/cidadaos";

  static async buscarPorDocumento(documento: string): Promise<unknown> {
    const { data } = await provider.get(this.BASE_ROUTE, {
      params: { documento },
    });

    return data;
  }
}