import React, { useContext } from 'react';
import agricultura from "../../public/outrasImagens/setores/agricultura.png";
import tecnologia from "../../public/outrasImagens/setores/tecnologia.png";
import comercio from "../../public/outrasImagens/setores/comercio.png";
import industria from "../../public/outrasImagens/setores/industria.png";
import imobiliario from "../../public/outrasImagens/setores/imobiliario.png";
import energia from "../../public/outrasImagens/setores/torre-eletrica.png";
import { DadosEconomyGlobalContext } from "../dadosEconomyGlobal";
const PatrimonioInterface = () => {
  const { economiaSetores } = useContext(DadosEconomyGlobalContext);

const patrimonio = economiaSetores.patrimonio

  const investmentData = [
    { id: 1, value: economiaSetores.agricultura.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-green-500 to-green-600", icon: agricultura },
    { id: 2, value: economiaSetores.tecnologia.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-orange-500 to-orange-600", icon: tecnologia },
    { id: 3, value: economiaSetores.industria.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-gray-500 to-gray-600", icon: industria },
    { id: 4, value: economiaSetores.comercio.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-red-500 to-red-600", icon: comercio },
    { id: 5, value: economiaSetores.imobiliario.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-blue-500 to-blue-600", icon: imobiliario },
    { id: 6, value: economiaSetores.energia.economiaSetor.patrimonio, bgColor: "bg-gradient-to-r from-yellow-500 to-yellow-600", icon: energia },
  ];

  return (
    <div className="h-[600px] flex items-center justify-center w-[250px]">
      <div className="w-[250px] bg-surface-deep rounded-3xl p-4 shadow-2xl border border-border-subtle/20">
        
        {/* Cabeçalho */}
        <div className="bg-surface-panel border border-border-subtle/15 rounded-2xl p-5 text-center mb-5 shadow-lg w-full">
          <h2 className="text-fg-secondary text-base font-medium mb-2">Patrimônio total</h2>
          <div className="text-fg-primary text-2xl font-bold tabular-nums">R$ {(patrimonio).toLocaleString('pt-BR')},00</div>
        </div>

        {/* Lista de investimentos */}
        <div className="w-full space-y-3">
          {investmentData.map((item) => (
            <div
              key={item.id}
              className="flex overflow-hidden rounded-xl shadow-lg hover:-translate-y-1 transition-transform duration-200 cursor-pointer h-12"
            >
              {/* Ícone */}
              <div className={`h-full aspect-square ${item.bgColor} flex items-center justify-center text-white`}>
                <img src={item.icon} alt="" className="h-[60%] w-[60%] object-contain" />
              </div>

              {/* Valor */}
              <div className="flex-1 bg-surface-panel border border-border-subtle/15 h-full flex items-center px-4 text-fg-primary text-lg font-bold tabular-nums">
                R$ {(item.value).toLocaleString('pt-BR')},00
              </div>
            </div>
          ))}
        </div>

        {/* Rodapé */}
      </div>
    </div>
  );
};

export default PatrimonioInterface;
