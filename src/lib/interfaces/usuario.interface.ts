export interface IUsuario {
  usuario_id: number;
  nome: string;
  usuario: string;
  perfil: string;
  gerente_nome?: string;
  cobrador_nome?: string;
  disabled: boolean | number;
  
}