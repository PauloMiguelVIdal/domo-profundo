import React, { useContext, useEffect, useState } from "react";
// import { CentraldeDadosContext } from "../centralDeDadosContext";
import agricultura from "../../public/outrasImagens/setores/agricultura.png";
import tecnologia from "../../public/outrasImagens/setores/tecnologia.png";
import comercio from "../../public/outrasImagens/setores/comercio.png";
import industria from "../../public/outrasImagens/setores/industria.png";
import imobiliario from "../../public/outrasImagens/setores/imobiliario.png";
import energia from "../../public/outrasImagens/setores/torre-eletrica.png";
import grafico from "../../public/outrasImagens/setores/grafico.png";

import { useCentralStore, EDIFICIOS_BASE_DINAMICOS, EDIFICIOS_FINAIS_DINAMICOS_INICIAL, LICENCAS_DINAMICAS_GLOBAIS } from "../stores/useCentralStore";
import { SETOR_PALETA } from "../theme/setores";
import {
  EDIFICIOS_FINAIS_ESTATICOS,
  LICENCAS_ESTATICAS,
  EDIFICIOS_BASE_ESTATICOS,
  LICENCAS_ESTATICAS_GLOBAIS,
} from "../stores/dadosEstáticos";

export default function LicenseNec() {
  // const { dados, AtualizarDados } = useContext(CentraldeDadosContext);





  const setores = [
    { ...SETOR_PALETA.agricultura, corClasse: "bg-[#4CAF50]", img: agricultura, descLicença: "Com a Licença Global de Agricultura, você terá acesso a cultivos exclusivos, otimização de produções e melhorias que aumentarão sua rentabilidade. Liberte o potencial do setor agrícola agora mesmo!" },
    { ...SETOR_PALETA.tecnologia,  corClasse: "bg-[#FF8C42]", img: tecnologia, descLicença: "Com a Licença Global de Tecnologia, você desbloqueia inovações que podem transformar sua infraestrutura, otimizar processos e maximizar os lucros. Invista no futuro agora!" },
    { ...SETOR_PALETA.industria, corClasse: "bg-[#B3B3B3]", img: industria, descLicença: "Com a Licença Global de Indústria, você acessa fábricas avançadas e processos de produção que aceleram sua evolução e aumentam a eficiência. Não fique para trás!" },
    { ...SETOR_PALETA.comercio,  corClasse: "bg-[#FF4D4D]", img: comercio, descLicença: "Com a Licença Global de Comércio, você tem acesso a novos mercados, estratégias de vendas e expansão que podem levar seus negócios a um novo nível. Não perca essa oportunidade!" },
    { ...SETOR_PALETA.imobiliario,  corClasse: "bg-[#6666FF]", img: imobiliario, descLicença: "Com a Licença Global Imobiliária, você pode investir em novos terrenos, expandir suas construções e maximizar os retornos do mercado imobiliário. Abra as portas para grandes lucros!" },
    { ...SETOR_PALETA.energia, corClasse: "bg-[#FFD966]", img: energia, descLicença: "Com a Licença Global de Energia, você ativa fontes de energia sustentáveis e de alta performance, garantindo uma operação eficiente e lucrativa. Potencialize seu setor energético agora!" },
    { id: "grafico",  corClasse: "bg-brand-electric", img: grafico, cor1: "rgb(var(--brand-electric))", cor2: "rgb(var(--brand-electric))", cor3: "rgb(var(--brand-electric))", cor4: "rgb(var(--brand-electric))" },
  ];

  //   const getImageUrl = (nomeArquivo) => `/imagens/${nomeArquivo}.png`;
const getImageUrl = (nomeArquivo) => `/imagens/${nomeArquivo}.png`;
  const setorAtivo = useCentralStore.getState()
  const setorInfo = setores.find(setor => setor.id === setorAtivo);
  console.log(setorInfo)


  const edificio = 
  { nome: EDIFICIOS_FINAIS_ESTATICOS[setorAtivo].edificios[0].nome, 
    licenseNece: EDIFICIOS_FINAIS_ESTATICOS[setorAtivo].edificios[0].licençasNecessárias 
  };
  const arrayLicenseNece = edificio.licenseNece


  return (
    <div className="flex flex-col justify-start gap-[5px] w-full h-[80%] items-center">
      {arrayLicenseNece.map((nomeEdificio) => (
        <div className="w-full flex justify-between h-[20%]">
          <div
            key={nomeEdificio}
            style={{ backgroundColor: setorInfo.cor1 }}
            className="w-[20%] flex items-center justify-center aspect-square rounded-[20px]"
          >
            <div style={{ backgroundColor: setorInfo.cor3 }} className="flex items-center justify-center h-[95%] aspect-square rounded-[20px]">

              <div style={{ backgroundColor: setorInfo.cor1 }} className="flex items-center justify-center h-[95%] aspect-square rounded-[20px]">

                <div style={{ backgroundColor: setorInfo.cor2 }} className="flex items-center justify-center h-[95%] aspect-square rounded-[30px]">

                  <div style={{ background: `linear-gradient(135deg, ${setorInfo.cor1} 0%,${setorInfo.cor4}  100%)` }} className="flex items-center justify-center relative h-[95%] aspect-square rounded-[60px]">
                    <img
                      className="h-[70%] w-[] aspect-square"
                      src={getImageUrl(nomeEdificio)}
                      alt={nomeEdificio}
                    />
                    <div className="absolute bottom-[-2px] right-[-2px]">
                      <span className="relative flex size-2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-fg opacity-75"></span>
                        <span className="relative inline-flex size-2 rounded-full bg-fg"></span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>








          </div>
          <div
            key={nomeEdificio}
            style={{ backgroundColor: setorInfo.cor3 }}
            className="w-[75%] flex items-center justify-center aspect-square rounded-[10px] p-[10px]"
          >
            <h1 className="text-white text-[12px] font-bold">{nomeEdificio}</h1>
          </div>
        </div>

      ))}
    </div>
  )
}