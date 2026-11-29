'use client';

import { Modal as AntModal } from 'antd';

export default function Modal({ size = 'md', ...props }) {
  return size === 'xl'
    ? <AntModal {...props} width="min(60rem, calc(100vw - 2rem))" wrapClassName="modal-xl" centered />
    : <AntModal width={440} {...props} />;
}
