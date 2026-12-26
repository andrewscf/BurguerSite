import { useState } from "react"
import { Fragment } from "react"
import { BAIRROS, FORMAS_PAGAMENTO, taxaDoBairro } from '../../lib/config'
import { formatarPreco } from '../../lib/pedido'

const ROTULO = "block text-sm font-medium leading-6 text-gray-900"
const CAMPO = "block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"

function Entregar(props){
  const [metodo, setMetodo] = useState('')

  function onChangeTaxaHandler(event){
    props.setTaxaEntrega(taxaDoBairro(event.target.value))
  }

    return(<Fragment>

            <div className="text-start bg-white pb-5">

                <div className=" gap-x-6 gap-y-8 sm:grid-cols-6">
                <div className="sm:col-span-4 p-5">
                  <label htmlFor="entregar-nome" className={ROTULO}>
                    Nome
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="entregar-nome"
                      id="entregar-nome"
                      autoComplete="name"
                      className={CAMPO}
                      placeholder="Seu nome"
                      ref={props.entregarNome}
                      required
                    />
                  </div>
                </div>
                <div className="aplicar-css8">
                <div className="w-50 pl-5 pr-5">
                  <label htmlFor="entregar-endereco" className={ROTULO}>
                    Endereço
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="entregar-endereco"
                      id="entregar-endereco"
                      autoComplete="street-address"
                      className={CAMPO}
                      placeholder="Rua ou avenida"
                      ref={props.entregarEndereço}
                      required
                    />
                  </div>
                </div>
                <div className="w-20 pr-5">
                  <label htmlFor="entregar-numero" className={ROTULO}>
                    Número
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="entregar-numero"
                      id="entregar-numero"
                      className={CAMPO}
                      ref={props.entregarNumero}
                      required
                    />
                  </div>
                </div>
                </div>
                <div className="aplicar-css8 pl-5 pr-5 pt-5">
                    <div className="sm:col-span-3">
                      <label htmlFor="entregar-bairro" className={ROTULO}>
                        Bairro
                      </label>
                      <div className="mt-2">
                        <select
                          id="entregar-bairro"
                          name="entregar-bairro"
                          className={CAMPO + " sm:max-w-xs"}
                          ref={props.entregarBairro}
                          onChange={onChangeTaxaHandler}
                          defaultValue=""
                          required
                        >
                          <option value="" disabled>Selecione o bairro</option>
                          {BAIRROS.map(bairro => <option key={bairro.nome} value={bairro.nome}>{bairro.nome}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-col text-sm font-medium leading-6 text-gray-900 justify-evenly text-center w-20">
                        <p>Entrega</p>
                        <p>{formatarPreco(props.taxaEntrega)}</p>
                    </div>
                </div>

                </div>

            </div>
            <div className='text-start p-5 pl-7 bg-creme shadow-inner'>
                <p><strong>Escolha como pagar</strong></p>
            </div>
            <div className="text-start bg-white pt-2">
            <div className="pl-5 pr-5 mt-5">
                    <div className="sm:col-span-3">
                      <label htmlFor="entregar-metodo" className={ROTULO}>
                        Forma de pagamento
                      </label>
                      <div className="mt-2">
                        <select
                          onChange={(event) => setMetodo(event.target.value)}
                          id="entregar-metodo"
                          name="entregar-metodo"
                          className={CAMPO + " sm:max-w-xs"}
                          ref={props.entregarMetodo}
                          value={metodo}
                          required
                        >
                          <option value="" disabled>Selecione</option>
                          {FORMAS_PAGAMENTO.map(forma => <option key={forma}>{forma}</option>)}
                        </select>
                      </div>
                    </div>

                    {metodo === 'Dinheiro' && <div className="w-40 pr-5 mt-4">
                      <label htmlFor="entregar-troco" className={ROTULO}>
                      Troco para (R$)
                      </label>
                      <div className="mt-2">
                      <input
                      type="text"
                      inputMode="decimal"
                      name="entregar-troco"
                      id="entregar-troco"
                      placeholder="Ex.: 50"
                      className={CAMPO}
                      ref={props.entregarTroco}
                      />
                      </div>
                  </div>}
                </div>

                <div className="col-span-full p-5">
                  <label htmlFor="entregar-obs" className={ROTULO}>
                    Observação
                  </label>
                  <div className="mt-2">
                    <textarea
                      id="entregar-obs"
                      name="entregar-obs"
                      rows={3}
                      className={CAMPO}
                      defaultValue={''}
                      ref={props.entregarObc}
                    />
                  </div>

                </div>

            </div>

    </Fragment>
    )
}

export default Entregar
