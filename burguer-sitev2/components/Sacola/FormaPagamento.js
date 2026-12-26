import { useState } from 'react'
import { FORMAS_PAGAMENTO } from '../../lib/config'

const ROTULO = 'block text-sm font-medium leading-6 text-gray-900'
const CAMPO = 'block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6'

// Forma de pagamento (e troco, se for dinheiro) para retirada e retirada agendada.
// O estabelecimento usa essa informação no fechamento do caixa.
function FormaPagamento({ prefixo, refMetodo, refTroco }) {
  const [metodo, setMetodo] = useState('')

  return (
    <div className='pl-5 pr-5 pb-5'>
      <label htmlFor={`${prefixo}-metodo`} className={ROTULO}>
        Forma de pagamento
      </label>
      <div className='mt-2'>
        <select
          id={`${prefixo}-metodo`}
          name={`${prefixo}-metodo`}
          className={CAMPO + ' sm:max-w-xs'}
          ref={refMetodo}
          value={metodo}
          onChange={(event) => setMetodo(event.target.value)}
          required
        >
          <option value='' disabled>Selecione</option>
          {FORMAS_PAGAMENTO.map((forma) => <option key={forma}>{forma}</option>)}
        </select>
      </div>

      {metodo === 'Dinheiro' && (
        <div className='w-40 mt-4'>
          <label htmlFor={`${prefixo}-troco`} className={ROTULO}>
            Troco para (R$)
          </label>
          <div className='mt-2'>
            <input
              type='text'
              inputMode='decimal'
              name={`${prefixo}-troco`}
              id={`${prefixo}-troco`}
              placeholder='Ex.: 50'
              className={CAMPO}
              ref={refTroco}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default FormaPagamento
