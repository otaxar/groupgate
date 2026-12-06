import React, { Component } from 'react';
import { Modal, Button, Form, Card } from 'semantic-ui-react';
import InlineError from "../messages/InlineError";
import axiosInstance from '../../lib/axiosInstance';

// Correction of the default Modal formatting bug
const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

const providerOptions = [
  { value: '', text: 'Select Provider' },
  { value: 'LinkedIn', text: 'LinkedIn' },
  { value: 'Git', text: 'Git' },
  { value: 'StackOverflow', text: 'StackOverflow' },
  { value: 'HackerRank', text: 'HackerRank' },
  { value: 'Other', text: 'Other' },
];

class ModalAddRef extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: {
        provider: props.provider || '',
        url: props.url || ''
      },
      open: false,
      errors: {},
    };
  }

  componentDidUpdate(prevProps) {
    // Update when editMode changes OR when in edit mode and props change
    if (prevProps.editMode !== this.props.editMode ||
        (this.props.editMode && (
          prevProps.provider !== this.props.provider ||
          prevProps.url !== this.props.url
        ))) {
      this.setState({
        data: {
          provider: this.props.provider || '',
          url: this.props.url || ''
        },
        errors: {},
      });
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      data: {
        provider: this.props.provider || '',
        url: this.props.url || ''
      }
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      data: { provider: '', url: '' },
      open: false,
      errors: {},
    });
  };

  validate = data => {
    const errors = {};
    if (!data.url) { errors.url = "Can't be blank"; }
    if (!data.provider) { errors.provider = "Provider must be selected"; }
    return errors;
  };

  handleProviderChange = (e) => {
    this.setState({ data: { ...this.state.data, provider: e.target.value } });
  };

  handleUrlChange = (e) => {
    this.setState({ data: { ...this.state.data, url: e.target.value } });
  };

  onSubmit = () => {
    const errors = this.validate(this.state.data);
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      if (this.props.editMode) {
        // Call update callback with (id, payload)
        this.props.update(this.props.index, this.state.data);
      } else {
        // Call add callback with payload
        this.props.add(this.state.data);
      }
      this.reset();
    }
  };

  render() {
    const { open, dimmer, errors, data } = this.state;
    const isEdit = this.props.editMode;

    return (
      <div>
        {isEdit ? (
          <Button icon='pencil' size='mini' basic floated='right' onClick={this.show('blurring')} />
        ) : (
          <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Reference</Button>
        )}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>{isEdit ? 'Edit Reference' : '+ Add Reference'}</Modal.Header>
          <Modal.Content>
            <Card.Group itemsPerRow='1'>
              <Card>
                <Card.Content>
                  <Card.Description>
                    <Form.Field error={!!errors.provider}>
                      <label>Reference Provider</label>
                      <select
                        className='ui dropdown'
                        value={data.provider}
                        onChange={this.handleProviderChange}
                      >
                        {providerOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.text}
                          </option>
                        ))}
                      </select>
                    </Form.Field>
                    {errors.provider && <InlineError text={errors.provider} />}
                  </Card.Description>
                  <br/>
                  <Card.Description>
                    <Form.Field error={!!errors.url}>
                      <Form.Input
                        fluid
                        placeholder='HTTP link to your profile'
                        type='text'
                        id='url'
                        name='url'
                        className='login-form-control'
                        value={data.url}
                        onChange={this.handleUrlChange}
                      />
                      {errors.url && <InlineError text={errors.url} />}
                    </Form.Field>
                  </Card.Description>
                  <br/>
                </Card.Content>
              </Card>
            </Card.Group>
          </Modal.Content>
          <Modal.Actions>
            <Button color='black' onClick={this.close}>
              Cancel
            </Button>
            <Button positive icon='checkmark' labelPosition='right' content='Save' onClick={this.onSubmit} />
          </Modal.Actions>
        </Modal>
      </div>
    );
  }
}

export default ModalAddRef;